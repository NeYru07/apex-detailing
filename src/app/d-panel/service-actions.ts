"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { fieldErrorsFrom, type ActionResult, type FormResult } from "@/lib/admin-forms";
import { adminAction, adminFormAction } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";

const price = z
  .string()
  .trim()
  .regex(/^\d{1,8}$/, "Только цифры")
  .transform(Number);

const serviceSchema = z
  .object({
    id: z.string().cuid(),
    description: z.string().trim().min(2, "Слишком короткое описание").max(300, "Не более 300 символов"),
    priceClass1: price,
    priceClass2: price,
    priceClass3: price,
    duration: z.string().trim().min(1, "Укажите срок").max(40, "Не более 40 символов"),
    isPopular: z.boolean(),
  })
  .refine((d) => d.priceClass1 <= d.priceClass2 && d.priceClass2 <= d.priceClass3, {
    message: "Цена не должна убывать от I к III классу",
    path: ["priceClass3"],
  });

function revalidatePublic() {
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/d-panel");
}

export async function updateService(_prev: FormResult, formData: FormData): Promise<FormResult> {
  return adminFormAction(async () => {
    const parsed = serviceSchema.safeParse({
      id: formData.get("id"),
      description: formData.get("description"),
      priceClass1: formData.get("priceClass1"),
      priceClass2: formData.get("priceClass2"),
      priceClass3: formData.get("priceClass3"),
      duration: formData.get("duration"),
      isPopular: formData.get("isPopular") === "on",
    });
    if (!parsed.success) {
      return { status: "error", message: "Проверьте поля", fieldErrors: fieldErrorsFrom(parsed.error) };
    }

    const { id, ...data } = parsed.data;
    const { count } = await prisma.service.updateMany({ where: { id }, data });
    if (count === 0) return { status: "error", message: "Услуга не найдена" };

    revalidatePublic();
    return { status: "success", message: "Сохранено" };
  });
}

export async function deleteService(serviceId: string): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = z.string().cuid().safeParse(serviceId);
    if (!parsed.success) return { ok: false, error: "Некорректные данные" };

    await prisma.service.deleteMany({ where: { id: parsed.data } });
    revalidatePublic();
    return { ok: true };
  });
}