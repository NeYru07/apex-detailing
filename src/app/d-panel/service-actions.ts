"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { Service } from "@/generated/prisma/client";
import {
  fieldErrorsFrom,
  rawValues,
  type ActionResult,
  type FormResult,
} from "@/lib/admin-forms";
import { adminAction, adminFormAction } from "@/lib/auth/guard";
import { prisma } from "@/lib/prisma";
import { SERVICE_CATEGORIES } from "@/lib/service-categories";

const CATEGORY_KEYS = SERVICE_CATEGORIES.map((c) => c.key) as [
  Service["category"],
  ...Service["category"][],
];

const price = z
  .string()
  .trim()
  .regex(/^\d{1,8}$/, "Только цифры")
  .transform(Number);

const baseFields = {
  description: z
    .string()
    .trim()
    .min(2, "Слишком короткое описание")
    .max(300, "Не более 300 символов"),
  priceClass1: price,
  priceClass2: price,
  priceClass3: price,
  duration: z
    .string()
    .trim()
    .min(1, "Укажите срок")
    .max(40, "Не более 40 символов"),
  isPopular: z.boolean(),
};

type Prices = { priceClass1: number; priceClass2: number; priceClass3: number };
const pricesAscend = (d: Prices) =>
  d.priceClass1 <= d.priceClass2 && d.priceClass2 <= d.priceClass3;
const ascendIssue = {
  message: "Цена не должна убывать от I к III классу",
  path: ["priceClass3"],
};

const updateSchema = z
  .object({ id: z.string().cuid(), ...baseFields })
  .refine(pricesAscend, ascendIssue);

const createSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Укажите название")
      .max(60, "Не более 60 символов"),
    category: z.enum(CATEGORY_KEYS),
    exclusiveGroup: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]{0,40}$/, "Только латиница, цифры и дефис")
      .transform((v) => v || null),
    ...baseFields,
  })
  .refine(pricesAscend, ascendIssue);

function revalidatePublic() {
  revalidatePath("/");
  revalidatePath("/services");
  revalidatePath("/d-panel");
}

const priceInputs = (formData: FormData) => ({
  description: formData.get("description"),
  priceClass1: formData.get("priceClass1"),
  priceClass2: formData.get("priceClass2"),
  priceClass3: formData.get("priceClass3"),
  duration: formData.get("duration"),
  isPopular: formData.get("isPopular") === "on",
});

export async function updateService(
  _prev: FormResult,
  formData: FormData,
): Promise<FormResult> {
  return adminFormAction(async () => {
    const parsed = updateSchema.safeParse({
      id: formData.get("id"),
      ...priceInputs(formData),
    });
    if (!parsed.success) {
      return {
        status: "error",
        message: "Проверьте поля",
        fieldErrors: fieldErrorsFrom(parsed.error),
      };
    }

    const { id, ...data } = parsed.data;
    const { count } = await prisma.service.updateMany({ where: { id }, data });
    if (count === 0) return { status: "error", message: "Услуга не найдена" };

    revalidatePublic();
    return { status: "success", message: "Сохранено" };
  });
}

export async function createService(
  _prev: FormResult,
  formData: FormData,
): Promise<FormResult> {
  return adminFormAction(async () => {
    const parsed = createSchema.safeParse({
      title: formData.get("title"),
      category: formData.get("category"),
      exclusiveGroup: formData.get("exclusiveGroup") ?? "",
      ...priceInputs(formData),
    });
    if (!parsed.success) {
      return {
        status: "error",
        message: "Проверьте поля",
        fieldErrors: fieldErrorsFrom(parsed.error),
        values: rawValues(formData),
      };
    }

    // по названию главная находит услуги для комплексов, поэтому оно уникально
    const exists = await prisma.service.findFirst({
      where: { title: parsed.data.title },
      select: { id: true },
    });
    if (exists) {
      return {
        status: "error",
        message: "Проверьте поля",
        fieldErrors: { title: "Услуга с таким названием уже есть" },
        values: rawValues(formData),
      };
    }

    await prisma.service.create({ data: parsed.data });
    revalidatePublic();
    return { status: "success", message: "Услуга добавлена" };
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
