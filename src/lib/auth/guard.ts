import "server-only";
import { redirect } from "next/navigation";
import type { ActionResult, FormResult } from "@/lib/admin-forms";
import type { AuthResult } from "./result";
import { getSession, type AdminSession } from "./session";

const EXPIRED = "Сессия истекла. Войдите заново.";
const SERVER_ERROR = "Ошибка сервера. Попробуйте ещё раз.";

export async function adminAction(
  fn: (session: AdminSession) => Promise<ActionResult>,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: EXPIRED };
  try {
    return await fn(session);
  } catch (e) {
    console.error("[admin]", e);
    return { ok: false, error: SERVER_ERROR };
  }
}

export async function adminFormAction(
  fn: (session: AdminSession) => Promise<FormResult>,
): Promise<FormResult> {
  const session = await getSession();
  if (!session) return { status: "error", message: EXPIRED };
  try {
    return await fn(session);
  } catch (e) {
    console.error("[admin]", e);
    return { status: "error", message: SERVER_ERROR };
  }
}

/** Действия только для владельца */
export async function ownerAction(
  fn: (session: AdminSession) => Promise<ActionResult>,
): Promise<ActionResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: EXPIRED };
  if (session.role !== "OWNER")
    return { ok: false, error: "Недостаточно прав" };
  try {
    return await fn(session);
  } catch (e) {
    console.error("[admin]", e);
    return { ok: false, error: SERVER_ERROR };
  }
}

/** Действия профиля: возвращают ошибки по полям */
export async function authedAction(
  fn: (session: AdminSession) => Promise<AuthResult>,
): Promise<AuthResult> {
  const session = await getSession();
  if (!session) return { ok: false, error: EXPIRED };
  try {
    return await fn(session);
  } catch (e) {
    console.error("[profile]", e);
    return { ok: false, error: SERVER_ERROR };
  }
}

/** Для страниц: нет сессии, уходим на вход */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getSession();
  if (!session) redirect("/d-panel/login");
  return session;
}

export async function requireOwner(): Promise<AdminSession> {
  const session = await requireAdmin();
  if (session.role !== "OWNER") redirect("/d-panel");
  return session;
}
