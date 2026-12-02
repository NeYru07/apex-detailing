"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrorsFrom } from "@/lib/admin-forms";
import { consumeCode, issueCode } from "@/lib/auth/codes";
import { authedAction } from "@/lib/auth/guard";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { clientIp, isLimited, recordHit } from "@/lib/auth/rate-limit";
import type { AuthResult } from "@/lib/auth/result";
import { createSession } from "@/lib/auth/session";
import {
  codeField,
  emailField,
  isReservedUsername,
  passwordField,
  usernameField,
} from "@/lib/auth/validation";
import { codeMail, sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

const HOUR = 60 * 60 * 1000;
const QUARTER = 15 * 60 * 1000;

const fail = (
  error: string,
  fieldErrors?: Record<string, string>,
): AuthResult => ({ ok: false, error, fieldErrors });
const revalidatePanel = () => revalidatePath("/d-panel", "layout");

/** Проверка текущего пароля с ограничением числа неверных попыток */
async function checkCurrentPassword(
  adminId: string,
  password: string,
): Promise<boolean> {
  if (await isLimited("pw-check", adminId, 5, QUARTER)) return false;
  const row = await prisma.admin.findUnique({
    where: { id: adminId },
    select: { passwordHash: true },
  });
  const ok = row ? await verifyPassword(password, row.passwordHash) : false;
  if (!ok) await recordHit("pw-check", adminId);
  return ok;
}

/** Освобождает имя/почту от незавершённых регистраций и проверяет, что занято ли оно кем-то ещё */
async function isTaken(
  field: "username" | "email",
  value: string,
  selfId: string,
): Promise<boolean> {
  await prisma.admin.deleteMany({
    where: { status: "UNVERIFIED", [field]: value },
  });
  const other = await prisma.admin.findFirst({
    where: { [field]: value, NOT: { id: selfId } },
    select: { id: true },
  });
  return !!other;
}

export async function changeUsername(input: unknown): Promise<AuthResult> {
  return authedAction(async (s) => {
    const parsed = z.object({ username: usernameField }).safeParse(input);
    if (!parsed.success)
      return fail("Проверьте поле", fieldErrorsFrom(parsed.error));
    const { username } = parsed.data;

    if (username === s.username) return { ok: true };
    if (s.role !== "OWNER" && isReservedUsername(username))
      return fail("Проверьте поле", { username: "Это имя недоступно" });
    if (await isTaken("username", username, s.id))
      return fail("Проверьте поле", { username: "Это имя уже занято" });

    try {
      await prisma.admin.update({ where: { id: s.id }, data: { username } });
    } catch {
      return fail("Проверьте поле", { username: "Это имя уже занято" });
    }
    revalidatePanel();
    return { ok: true };
  });
}

const passwordSchema = z
  .object({
    current: z.string().min(1).max(128),
    password: passwordField,
    confirm: z.string(),
  })
  .superRefine((d, ctx) => {
    if (d.password !== d.confirm)
      ctx.addIssue({
        code: "custom",
        message: "Пароли не совпадают",
        path: ["confirm"],
      });
    if (d.password === d.current)
      ctx.addIssue({
        code: "custom",
        message: "Новый пароль совпадает с текущим",
        path: ["password"],
      });
  });

export async function changePassword(input: unknown): Promise<AuthResult> {
  return authedAction(async (s) => {
    const parsed = passwordSchema.safeParse(input);
    if (!parsed.success)
      return fail("Проверьте поля", fieldErrorsFrom(parsed.error));
    const { current, password } = parsed.data;

    if (password.toLowerCase().includes(s.username)) {
      return fail("Проверьте поля", {
        password: "Пароль не должен содержать имя пользователя",
      });
    }
    if (!(await checkCurrentPassword(s.id, current)))
      return fail("Проверьте поля", {
        current: "Неверный пароль или слишком много попыток",
      });

    const updated = await prisma.admin.update({
      where: { id: s.id },
      data: {
        passwordHash: await hashPassword(password),
        sessionVersion: { increment: 1 },
      },
      select: { id: true, sessionVersion: true },
    });
    await createSession(updated); // это устройство остаётся в системе, остальные выходят
    return { ok: true };
  });
}

export async function requestEmailChange(input: unknown): Promise<AuthResult> {
  return authedAction(async (s) => {
    const parsed = z
      .object({ email: emailField, current: z.string().min(1).max(128) })
      .safeParse(input);
    if (!parsed.success)
      return fail("Проверьте поля", fieldErrorsFrom(parsed.error));
    const { email, current } = parsed.data;

    if (email === s.email)
      return fail("Проверьте поля", { email: "Это уже ваша почта" });
    if (!(await checkCurrentPassword(s.id, current)))
      return fail("Проверьте поля", {
        current: "Неверный пароль или слишком много попыток",
      });
    if (await isTaken("email", email, s.id))
      return fail("Проверьте поля", { email: "Эта почта уже используется" });

    const ip = await clientIp();
    if (
      (await isLimited("mail-ip", ip, 10, HOUR)) ||
      (await isLimited("mail-email", email, 3, HOUR))
    ) {
      return fail("Слишком много писем. Повторите позже.");
    }

    const issued = await issueCode({
      email,
      purpose: "CHANGE_EMAIL",
      adminId: s.id,
    });
    if (!issued.ok)
      return fail(`Подождите ${issued.retryInSec} с перед повторной отправкой`);

    try {
      // код уходит на НОВЫЙ адрес: так подтверждается, что ящик вам доступен
      await sendMail({
        to: email,
        ...codeMail(
          issued.code,
          "Код для подтверждения новой почты в панели APEX DETAILING.",
        ),
      });
    } catch (e) {
      console.error("[email-change:mail]", e);
      return fail(
        "Не удалось отправить письмо. Проверьте адрес и попробуйте позже.",
      );
    }
    await Promise.all([
      recordHit("mail-ip", ip),
      recordHit("mail-email", email),
    ]);
    return { ok: true };
  });
}

export async function confirmEmailChange(input: unknown): Promise<AuthResult> {
  return authedAction(async (s) => {
    const parsed = z
      .object({ email: emailField, code: codeField })
      .safeParse(input);
    if (!parsed.success) return fail("Введите 6 цифр из письма");
    const { email, code } = parsed.data;

    if (await isLimited("email-confirm", s.id, 10, QUARTER))
      return fail("Слишком много попыток. Повторите позже.");
    await recordHit("email-confirm", s.id);

    if (
      !(await consumeCode({
        email,
        purpose: "CHANGE_EMAIL",
        code,
        adminId: s.id,
      }))
    ) {
      return fail("Неверный или просроченный код");
    }
    if (await isTaken("email", email, s.id))
      return fail("Эта почта уже используется");

    try {
      await prisma.admin.update({ where: { id: s.id }, data: { email } });
    } catch {
      return fail("Эта почта уже используется");
    }
    revalidatePanel();
    return { ok: true };
  });
}
