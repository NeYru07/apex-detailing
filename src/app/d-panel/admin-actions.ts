"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import type { ActionResult } from "@/lib/admin-forms";
import { ownerAction } from "@/lib/auth/guard";
import { sendMail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

const id = z.string().cuid();
const revalidatePanel = () => revalidatePath("/d-panel", "layout");

function notify(to: string, subject: string, text: string) {
  after(async () => {
    try {
      await sendMail({ to, subject, text });
    } catch (e) {
      console.error("[admins:mail]", e);
    }
  });
}

export async function approveAdmin(adminId: string): Promise<ActionResult> {
  return ownerAction(async () => {
    const parsed = id.safeParse(adminId);
    if (!parsed.success) return { ok: false, error: "Некорректные данные" };

    const admin = await prisma.admin.findFirst({
      where: { id: parsed.data, status: "PENDING", role: "ADMIN" },
      select: { email: true },
    });
    if (!admin) return { ok: false, error: "Заявка не найдена" };

    await prisma.admin.update({
      where: { id: parsed.data },
      data: { status: "ACTIVE" },
    });
    notify(
      admin.email,
      "Заявка подтверждена",
      "Ваша заявка на доступ к панели APEX DETAILING подтверждена. Теперь вы можете войти.",
    );
    revalidatePanel();
    return { ok: true };
  });
}

export async function rejectAdmin(adminId: string): Promise<ActionResult> {
  return ownerAction(async () => {
    const parsed = id.safeParse(adminId);
    if (!parsed.success) return { ok: false, error: "Некорректные данные" };

    const admin = await prisma.admin.findFirst({
      where: { id: parsed.data, status: "PENDING", role: "ADMIN" },
      select: { email: true },
    });
    if (!admin) return { ok: false, error: "Заявка не найдена" };

    await prisma.admin.delete({ where: { id: parsed.data } });
    notify(
      admin.email,
      "Заявка отклонена",
      "Ваша заявка на доступ к панели APEX DETAILING отклонена.",
    );
    revalidatePanel();
    return { ok: true };
  });
}

export async function deleteAdmin(adminId: string): Promise<ActionResult> {
  return ownerAction(async (session) => {
    const parsed = id.safeParse(adminId);
    if (!parsed.success) return { ok: false, error: "Некорректные данные" };
    if (parsed.data === session.id)
      return { ok: false, error: "Себя удалить нельзя" };

    // владельца удалить нельзя ни при каких условиях
    const { count } = await prisma.admin.deleteMany({
      where: { id: parsed.data, role: "ADMIN", status: "ACTIVE" },
    });
    if (count === 0) return { ok: false, error: "Администратор не найден" };

    // доступ пропадает сразу: getSession() каждый раз сверяется с БД
    revalidatePanel();
    return { ok: true };
  });
}
