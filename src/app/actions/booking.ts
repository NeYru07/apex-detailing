"use server";

import { prisma } from "@/lib/prisma";
import { totalPrice, type CarClass } from "@/lib/pricing";
import { bookingSchema } from "@/lib/validation";
import { EXCLUSIVE_CATEGORIES } from "@/lib/service-categories";

export interface BookingState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<"customerName" | "phone" | "carModel", string>>;
  values?: { customerName: string; phone: string; carModel: string };
}

const MAX_PER_PHONE_PER_HOUR = 3;

export async function createBooking(
  _prev: BookingState,
  formData: FormData,
): Promise<BookingState> {
  const parsed = bookingSchema.safeParse({
    customerName: formData.get("customerName"),
    phone: formData.get("phone"),
    carModel: formData.get("carModel"),
    carClass: formData.get("carClass") ?? "1",
    serviceIds: formData.getAll("serviceIds"),
    topic: formData.get("topic") || undefined,
    website: formData.get("website") || undefined,
  });

  const typed = {
    customerName: String(formData.get("customerName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    carModel: String(formData.get("carModel") ?? ""),
  };

  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === "website")) {
      return { status: "success" };
    }
    const flat = parsed.error.flatten().fieldErrors;
    return {
      status: "error",
      message: "Проверьте введённые данные",
      fieldErrors: {
        customerName: flat.customerName?.[0],
        phone: flat.phone?.[0],
        carModel: flat.carModel?.[0],
      },
      values: typed,
    };
  }

  const { customerName, phone, carModel, carClass, serviceIds, topic } =
    parsed.data;

  const recent = await prisma.booking.count({
    where: { phone, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
  });
  if (recent >= MAX_PER_PHONE_PER_HOUR) {
    return {
      status: "error",
      message: "Слишком много заявок. Мы уже свяжемся с вами.",
      values: typed,
    };
  }

  const uniqueIds = [...new Set(serviceIds)];
  const services = uniqueIds.length
    ? await prisma.service.findMany({ where: { id: { in: uniqueIds } } })
    : [];

  if (services.length !== uniqueIds.length) {
    return {
      status: "error",
      message: "Часть услуг больше недоступна. Обновите страницу.",
      values: typed,
    };

    const hasExclusiveClash = EXCLUSIVE_CATEGORIES.some(
      (category) => services.filter((s) => s.category === category).length > 1,
    );
    if (hasExclusiveClash) {
      return {
        status: "error",
        message: "Выберите один вариант оклейки: варианты нельзя сочетать.",
        values: typed,
      };
    }
  }

  const selectedServices = services.length
    ? services.map((s) => s.title).join(", ")
    : (topic ?? "Консультация");

  try {
    await prisma.booking.create({
      data: {
        customerName,
        phone,
        carModel,
        selectedServices,
        estimatedPrice: services.length
          ? totalPrice(services, carClass as CarClass)
          : null,
      },
    });
  } catch (e) {
    console.error("[createBooking]", e);
    return {
      status: "error",
      message: "Не удалось отправить заявку. Попробуйте позже.",
      values: typed,
    };
  }

  return { status: "success" };
}
