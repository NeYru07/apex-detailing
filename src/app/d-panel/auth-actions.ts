"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ensureOwner } from "@/lib/auth/owner";
import { burnPasswordCheck, verifyPassword } from "@/lib/auth/password";
import {
  clearHits,
  clientIp,
  isLimited,
  recordHit,
} from "@/lib/auth/rate-limit";
import { createSession, destroySession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export interface LoginState {
  error?: string;
}

const WINDOW_MS = 15 * 60 * 1000;

const loginSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1).max(254),
  password: z.string().min(1).max(128),
});

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Введите логин и пароль" };
  const { identifier, password } = parsed.data;

  await ensureOwner();

  // лимит и по IP, и по самому логину: перебор с разных адресов тоже упирается в предел
  const ip = await clientIp();
  if (
    (await isLimited("login-ip", ip, 8, WINDOW_MS)) ||
    (await isLimited("login-id", identifier, 10, WINDOW_MS))
  ) {
    return { error: "Слишком много попыток. Повторите через 15 минут." };
  }

  // в логине нет «@», в почте он обязателен, поэтому совпадения между ними невозможны
  const admin = await prisma.admin.findFirst({
    where: { OR: [{ username: identifier }, { email: identifier }] },
  });
  const valid = admin
    ? await verifyPassword(password, admin.passwordHash)
    : (await burnPasswordCheck(password), false);

  if (!admin || !valid) {
    await Promise.all([
      recordHit("login-ip", ip),
      recordHit("login-id", identifier),
    ]);
    return { error: "Неверный логин или пароль" };
  }

  // статус раскрываем только тому, кто знает пароль
  if (admin.status === "UNVERIFIED")
    return { error: "Почта не подтверждена. Пройдите регистрацию заново." };
  if (admin.status === "PENDING")
    return { error: "Заявка ожидает подтверждения главным администратором." };

  await clearHits("login-id", identifier);
  await createSession(admin);
  redirect("/d-panel");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/d-panel/login");
}
