"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ActionResult } from "@/lib/admin-forms";
import { adminAction } from "@/lib/auth/guard";
import { BOOKING_STATUSES } from "@/lib/booking-status";
import { prisma } from "@/lib/prisma";

const id = z.string().cuid();

export async function updateBookingStatus(
  bookingId: string,
  status: string,
): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = z
      .object({ id, status: z.enum(BOOKING_STATUSES) })
      .safeParse({ id: bookingId, status });
    if (!parsed.success) return { ok: false, error: "Некорректные данные" };

    const { count } = await prisma.booking.updateMany({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });
    if (count === 0) return { ok: false, error: "Заявка не найдена" };

    revalidatePath("/d-panel", "layout");
    return { ok: true };
  });
}

export async function deleteBooking(bookingId: string): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = id.safeParse(bookingId);
    if (!parsed.success) return { ok: false, error: "Некорректные данные" };

    await prisma.booking.deleteMany({ where: { id: parsed.data } });
    revalidatePath("/d-panel", "layout");
    return { ok: true };
  });
}
