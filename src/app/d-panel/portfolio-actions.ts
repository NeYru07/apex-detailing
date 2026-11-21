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

const imagePath = z
  .string()
  .trim()
  .regex(
    /^\/portfolio\/[a-z0-9][a-z0-9._-]{0,80}\.(?:jpe?g|png|webp|avif)$/,
    "Формат: /portfolio/name.jpg (строчные буквы)",
  )
  .or(z.literal(""));

const caseSchema = z.object({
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
  imageUrl: imagePath,
});

function revalidatePublic() {
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath("/d-panel");
}

export async function createCase(
  _prev: FormResult,
  formData: FormData,
): Promise<FormResult> {
  return adminFormAction(async () => {
    const parsed = caseSchema.safeParse({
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

    await prisma.portfolioCase.create({
      data: { ...parsed.data, duration: parsed.data.duration || null },
    });

    revalidatePublic();
    return { status: "success", message: "Работа добавлена" };
  });
}

export async function deleteCase(caseId: string): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = z.string().cuid().safeParse(caseId);
    if (!parsed.success) return { ok: false, error: "Некорректные данные" };

    await prisma.portfolioCase.deleteMany({ where: { id: parsed.data } });
    revalidatePublic();
    return { ok: true };
  });
}
