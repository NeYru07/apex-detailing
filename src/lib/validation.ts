import { z } from "zod";

function normalizePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && (digits[0] === "7" || digits[0] === "8")) {
    return `+7${digits.slice(1)}`;
  }
  if (digits.length === 10 && digits[0] === "9") return `+7${digits}`;
  return null;
}

export const bookingSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Укажите имя")
    .max(60, "Слишком длинное имя"),
  phone: z
    .string()
    .trim()
    .transform((v, ctx) => {
      const normalized = normalizePhone(v);
      if (!normalized) {
        ctx.addIssue({
          code: "custom",
          message: "Введите корректный номер телефона",
        });
        return z.NEVER;
      }
      return normalized;
    }),
  carModel: z
    .string()
    .trim()
    .min(2, "Укажите марку и модель")
    .max(80, "Слишком длинное название"),
  carClass: z.enum(["1", "2", "3"]).transform((v) => Number(v) as 1 | 2 | 3),
  serviceIds: z.array(z.string().cuid()).max(20),
  topic: z.string().trim().max(120).optional(),
  website: z.string().max(0).optional(),
});

export type BookingInput = z.infer<typeof bookingSchema>;
