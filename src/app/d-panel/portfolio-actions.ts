"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  fieldErrorsFrom,
  rawValues,
  type ActionResult,
  type FormResult,
} from "@/lib/admin-forms";
import { adminAction, adminFormAction } from "@/lib/auth/guard";
import { CATEGORY_SLUGS } from "@/lib/categories";
import { prisma } from "@/lib/prisma";
import { deleteImage, isAllowedImageUrl } from "@/lib/storage";

const caseSchema = z.object({
  id: z.string().cuid().optional(),
  carTitle: z
    .string()
    .trim()
    .min(2, "Укажите авто")
    .max(80, "Не более 80 символов"),
  category: z.enum(CATEGORY_SLUGS),
  workSummary: z
    .string()
    .trim()
    .min(5, "Опишите работы")
    .max(300, "Не более 300 символов"),
  materials: z
    .string()
    .trim()
    .min(2, "Укажите материалы")
    .max(120, "Не более 120 символов"),
  duration: z.string().trim().max(40, "Не более 40 символов"),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .refine(isAllowedImageUrl, "Недопустимый адрес изображения"),
});

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/d-panel", "layout");
}

/** Есть hidden-поле id: правка, иначе создание */
export async function saveCase(
  _prev: FormResult,
  formData: FormData,
): Promise<FormResult> {
  return adminFormAction(async () => {
    const rawId = formData.get("id");
    const parsed = caseSchema.safeParse({
      id: typeof rawId === "string" && rawId ? rawId : undefined,
      carTitle: formData.get("carTitle"),
      category: formData.get("category"),
      workSummary: formData.get("workSummary"),
      materials: formData.get("materials"),
      duration: formData.get("duration") ?? "",
      imageUrl: formData.get("imageUrl") ?? "",
    });
    if (!parsed.success) {
      return {
        status: "error",
        message: "Проверьте поля",
        fieldErrors: fieldErrorsFrom(parsed.error),
        values: rawValues(formData),
      };
    }

    const { id, ...data } = parsed.data;
    const payload = { ...data, duration: data.duration || null };

    if (id) {
      const existing = await prisma.portfolioCase.findUnique({
        where: { id },
        select: { imageUrl: true },
      });
      if (!existing) return { status: "error", message: "Работа не найдена" };

      await prisma.portfolioCase.update({ where: { id }, data: payload });
      if (existing.imageUrl !== payload.imageUrl)
        await deleteImage(existing.imageUrl);
    } else {
      await prisma.portfolioCase.create({ data: payload });
    }

    revalidateAll();
    return {
      status: "success",
      message: id ? "Сохранено" : "Работа добавлена",
    };
  });
}

export async function deleteCase(caseId: string): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = z.string().cuid().safeParse(caseId);
    if (!parsed.success) return { ok: false, error: "Некорректные данные" };

    const existing = await prisma.portfolioCase.findUnique({
      where: { id: parsed.data },
      select: { imageUrl: true },
    });
    await prisma.portfolioCase.deleteMany({ where: { id: parsed.data } });
    if (existing) await deleteImage(existing.imageUrl);

    revalidateAll();
    return { ok: true };
  });
}
