"use server";

import { createHash, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export interface LoginState {
  error?: string;
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_PER_IP = 5;

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** SHA-256 даёт буферы одинаковой длины: timingSafeEqual не бросает и не выдаёт длину пароля */
function passwordMatches(input: string, expected: string): boolean {
  return timingSafeEqual(sha256(input), sha256(expected));
}

/** IP хранится только в виде хеша */
async function clientKey(): Promise<string> {
  const h = await headers();
  const ip =
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  return createHash("sha256")
    .update(`${ip}|${process.env.SESSION_SECRET}`)
    .digest("hex");
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = z.object({ password: z.string().min(1).max(200) }).safeParse({
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Введите пароль" };

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 12 || !process.env.SESSION_SECRET) {
    console.error(
      "[auth] Задайте ADMIN_PASSWORD (от 12 символов) и SESSION_SECRET",
    );
    return { error: "Вход временно недоступен" };
  }

  const ipHash = await clientKey();
  const failed = await prisma.loginAttempt.count({
    where: { ipHash, createdAt: { gte: new Date(Date.now() - WINDOW_MS) } },
  });
  if (failed >= MAX_FAILED_PER_IP) {
    return { error: "Слишком много попыток. Повторите через 15 минут." };
  }

  if (!passwordMatches(parsed.data.password, expected)) {
    await Promise.all([
      prisma.loginAttempt.create({ data: { ipHash } }),
      prisma.loginAttempt.deleteMany({
        where: { createdAt: { lt: new Date(Date.now() - 24 * 3600 * 1000) } },
      }),
    ]);
    return { error: "Неверный пароль" };
  }

  await prisma.loginAttempt.deleteMany({ where: { ipHash } });
  await createSession();
  redirect("/d-panel");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/d-panel/login");
}
