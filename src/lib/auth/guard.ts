import "server-only";
import type { ActionResult, FormResult } from "@/lib/admin-forms";
import { redirect } from "next/navigation";
import { getSession } from "./session";

/** Для страниц админки: нет сессии, уходим на вход */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/d-panel/login");
  return session;
}

export async function adminAction(
  fn: () => Promise<ActionResult>,
): Promise<ActionResult> {
  if (!(await getSession()))
    return { ok: false, error: "Сессия истекла. Войдите заново." };
  try {
    return await fn();
  } catch (e) {
    console.error("[admin]", e);
    return { ok: false, error: "Ошибка сервера. Попробуйте ещё раз." };
  }
}

export async function adminFormAction(
  fn: () => Promise<FormResult>,
): Promise<FormResult> {
  if (!(await getSession())) {
    return {
      status: "error",
      message: "Сессия истекла. Обновите страницу и войдите заново.",
    };
  }
  try {
    return await fn();
  } catch (e) {
    console.error("[admin]", e);
    return { status: "error", message: "Ошибка сервера. Попробуйте ещё раз." };
  }
}
