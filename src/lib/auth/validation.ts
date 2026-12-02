import { z } from "zod";

export const usernameField = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_.-]{3,24}$/, "3–24 символа: латиница, цифры, _ . -");
export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "Слишком длинная почта")
  .email("Некорректная почта");
export const passwordField = z
  .string()
  .min(10, "Минимум 10 символов")
  .max(128, "Не более 128 символов");
export const codeField = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Код состоит из 6 цифр");

const RESERVED = new Set([
  "admin",
  "administrator",
  "owner",
  "root",
  "support",
  "moderator",
  "apex",
]);
export const isReservedUsername = (value: string) => RESERVED.has(value);

export const registerSchema = z
  .object({
    username: usernameField,
    email: emailField,
    password: passwordField,
    confirm: z.string(),
  })
  .superRefine((d, ctx) => {
    if (d.password !== d.confirm)
      ctx.addIssue({
        code: "custom",
        message: "Пароли не совпадают",
        path: ["confirm"],
      });
    if (d.password.toLowerCase().includes(d.username))
      ctx.addIssue({
        code: "custom",
        message: "Пароль не должен содержать имя пользователя",
        path: ["password"],
      });
    if (isReservedUsername(d.username))
      ctx.addIssue({
        code: "custom",
        message: "Это имя недоступно",
        path: ["username"],
      });
  });
