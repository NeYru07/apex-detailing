"use server";

import { after } from "next/server";
import { z } from "zod";
import { fieldErrorsFrom } from "@/lib/admin-forms";
import { consumeCode, issueCode } from "@/lib/auth/codes";
import { ensureOwner } from "@/lib/auth/owner";
import { hashPassword } from "@/lib/auth/password";
import { clientIp, isLimited, recordHit } from "@/lib/auth/rate-limit";
import type { AuthResult } from "@/lib/auth/result";
import {
  codeField,
  emailField,
  passwordField,
  registerSchema,
} from "@/lib/auth/validation";
import { codeMail, sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

const HOUR = 60 * 60 * 1000;
const QUARTER = 15 * 60 * 1000;

const fail = (
  error: string,
  fieldErrors?: Record<string, string>,
): AuthResult => ({ ok: false, error, fieldErrors });

/** Защита чужих ящиков от спама: лимит писем на IP и на адрес получателя */
async function mailLimited(email: string, ip: string): Promise<boolean> {
  return (
    (await isLimited("mail-ip", ip, 10, HOUR)) ||
    (await isLimited("mail-email", email, 3, HOUR))
  );
}
const recordMail = (email: string, ip: string) =>
  Promise.all([recordHit("mail-ip", ip), recordHit("mail-email", email)]);

// ───────── Регистрация ─────────

export async function registerAdmin(input: unknown): Promise<AuthResult> {
  await ensureOwner();
  const ip = await clientIp();
  if (await isLimited("register-ip", ip, 5, HOUR))
    return fail("Слишком много попыток регистрации. Повторите позже.");

  const parsed = registerSchema.safeParse(input);
  if (!parsed.success)
    return fail("Проверьте поля", fieldErrorsFrom(parsed.error));
  const { username, email, password } = parsed.data;

  if (await mailLimited(email, ip))
    return fail("Слишком много писем на этот адрес. Повторите позже.");
  await recordHit("register-ip", ip);

  // незавершённые регистрации не должны занимать имя и почту
  await prisma.admin.deleteMany({
    where: { status: "UNVERIFIED", OR: [{ username }, { email }] },
  });
  await prisma.verificationCode.deleteMany({
    where: { email, purpose: "REGISTER" },
  });

  const taken = await prisma.admin.findFirst({
    where: { OR: [{ username }, { email }] },
    select: { username: true },
  });
  if (taken) {
    return taken.username === username
      ? fail("Проверьте поля", { username: "Это имя уже занято" })
      : fail("Проверьте поля", { email: "Эта почта уже используется" });
  }

  let adminId: string;
  try {
    const created = await prisma.admin.create({
      data: { username, email, passwordHash: await hashPassword(password) },
      select: { id: true },
    });
    adminId = created.id;
  } catch (e) {
    console.error("[register]", e);
    return fail("Имя или почта уже заняты");
  }

  const issued = await issueCode({ email, purpose: "REGISTER", adminId });
  if (!issued.ok) return fail("Подождите немного и повторите");

  try {
    await sendMail({
      to: email,
      ...codeMail(
        issued.code,
        "Код подтверждения регистрации в панели APEX DETAILING.",
      ),
    });
  } catch (e) {
    console.error("[register:mail]", e);
    await prisma.admin.delete({ where: { id: adminId } });
    return fail(
      "Не удалось отправить письмо. Проверьте адрес и попробуйте позже.",
    );
  }

  await recordMail(email, ip);
  return { ok: true };
}

export async function verifyRegistration(input: unknown): Promise<AuthResult> {
  const parsed = z
    .object({ email: emailField, code: codeField })
    .safeParse(input);
  if (!parsed.success) return fail("Введите 6 цифр из письма");
  const { email, code } = parsed.data;

  const ip = await clientIp();
  if (await isLimited("verify-ip", ip, 20, QUARTER))
    return fail("Слишком много попыток. Повторите позже.");
  await recordHit("verify-ip", ip);

  const admin = await prisma.admin.findFirst({
    where: { email, status: "UNVERIFIED" },
    select: { id: true },
  });
  const ok = admin
    ? await consumeCode({ email, purpose: "REGISTER", code, adminId: admin.id })
    : false;
  if (!admin || !ok) return fail("Неверный или просроченный код");

  await prisma.admin.update({
    where: { id: admin.id },
    data: { status: "PENDING" },
  });
  return { ok: true };
}

export async function resendRegistrationCode(
  input: unknown,
): Promise<AuthResult> {
  const parsed = z.object({ email: emailField }).safeParse(input);
  if (!parsed.success) return fail("Некорректная почта");
  const { email } = parsed.data;

  const ip = await clientIp();
  if (await mailLimited(email, ip))
    return fail("Слишком много писем. Повторите позже.");

  const admin = await prisma.admin.findFirst({
    where: { email, status: "UNVERIFIED" },
    select: { id: true },
  });
  if (!admin) return { ok: true };

  const issued = await issueCode({
    email,
    purpose: "REGISTER",
    adminId: admin.id,
  });
  if (!issued.ok)
    return fail(`Подождите ${issued.retryInSec} с перед повторной отправкой`);

  try {
    await sendMail({
      to: email,
      ...codeMail(
        issued.code,
        "Код подтверждения регистрации в панели APEX DETAILING.",
      ),
    });
  } catch (e) {
    console.error("[register:resend]", e);
    return fail("Не удалось отправить письмо. Попробуйте позже.");
  }
  await recordMail(email, ip);
  return { ok: true };
}

// ───────── Восстановление пароля ─────────

/** Всегда отвечает «ok»: нельзя узнать, есть ли такая почта. Письмо уходит после ответа, чтобы время ответа не выдавало результат */
export async function requestPasswordReset(
  input: unknown,
): Promise<AuthResult> {
  const parsed = z.object({ email: emailField }).safeParse(input);
  if (!parsed.success) return fail("Некорректная почта");
  const { email } = parsed.data;

  const ip = await clientIp();
  if (await mailLimited(email, ip)) return { ok: true };
  await recordMail(email, ip);

  const admin = await prisma.admin.findFirst({
    where: { email, status: "ACTIVE" },
    select: { id: true },
  });
  if (admin) {
    const issued = await issueCode({
      email,
      purpose: "RESET_PASSWORD",
      adminId: admin.id,
    });
    if (issued.ok) {
      const mail = codeMail(
        issued.code,
        "Код для сброса пароля в панели APEX DETAILING.",
      );
      after(async () => {
        try {
          await sendMail({ to: email, ...mail });
        } catch (e) {
          console.error("[reset:mail]", e);
        }
      });
    }
  }
  return { ok: true };
}

const resetSchema = z
  .object({
    email: emailField,
    code: codeField,
    password: passwordField,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, {
    message: "Пароли не совпадают",
    path: ["confirm"],
  });

export async function confirmPasswordReset(
  input: unknown,
): Promise<AuthResult> {
  const ip = await clientIp();
  if (await isLimited("reset-ip", ip, 10, QUARTER))
    return fail("Слишком много попыток. Повторите позже.");
  await recordHit("reset-ip", ip);

  const parsed = resetSchema.safeParse(input);
  if (!parsed.success)
    return fail("Проверьте поля", fieldErrorsFrom(parsed.error));
  const { email, code, password } = parsed.data;

  const admin = await prisma.admin.findFirst({
    where: { email, status: "ACTIVE" },
    select: { id: true },
  });
  const ok = admin
    ? await consumeCode({ email, purpose: "RESET_PASSWORD", code })
    : false;
  if (!admin || !ok) return fail("Неверный или просроченный код");

  await prisma.admin.update({
    where: { id: admin.id },
    // sessionVersion + 1: все ранее выданные сессии сразу перестают работать
    data: {
      passwordHash: await hashPassword(password),
      sessionVersion: { increment: 1 },
    },
  });
  return { ok: true };
}
