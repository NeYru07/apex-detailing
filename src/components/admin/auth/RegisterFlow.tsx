"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  registerAdmin,
  resendRegistrationCode,
  verifyRegistration,
} from "@/app/d-panel/account-actions";
import { Field, inputCls } from "../ui";
import { AuthShell } from "./AuthShell";
import { CodeStep } from "./CodeStep";

const backLink = (
  <p>
    Уже есть доступ?{" "}
    <Link href="/d-panel/login" className="text-accent hover:underline">
      Войти
    </Link>
  </p>
);

export function RegisterFlow() {
  const [step, setStep] = useState<"form" | "code" | "done">("form");
  const [values, setValues] = useState({
    username: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const bind = (key: keyof typeof values) => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value })),
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError(null);
    startTransition(async () => {
      const result = await registerAdmin(values);
      if (result.ok) {
        setStep("code");
      } else {
        setErrors(result.fieldErrors ?? {});
        setFormError(result.fieldErrors ? null : result.error);
      }
    });
  }

  if (step === "done") {
    return (
      <AuthShell title="Заявка отправлена" footer={backLink}>
        <div className="flex flex-col items-center gap-3 text-center">
          <CheckCircle2 className="size-12 text-accent" aria-hidden />
          <p className="text-sm text-zinc-300">
            Почта подтверждена. Главный администратор рассмотрит заявку, вы
            сможете войти после одобрения (мы также напишем на почту).
          </p>
        </div>
      </AuthShell>
    );
  }

  if (step === "code") {
    return (
      <AuthShell title="Подтвердите почту" footer={backLink}>
        <CodeStep
          email={values.email}
          verify={(code) => verifyRegistration({ email: values.email, code })}
          resend={() => resendRegistrationCode({ email: values.email })}
          onSuccess={() => setStep("done")}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Регистрация"
      subtitle="Доступ выдаёт главный администратор"
      footer={backLink}
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Имя пользователя" error={errors.username}>
          <input
            {...bind("username")}
            autoComplete="username"
            required
            className={inputCls}
          />
        </Field>
        <Field label="Почта" error={errors.email}>
          <input
            type="email"
            {...bind("email")}
            autoComplete="email"
            required
            className={inputCls}
          />
        </Field>
        <Field label="Пароль (от 10 символов)" error={errors.password}>
          <input
            type="password"
            {...bind("password")}
            autoComplete="new-password"
            required
            className={inputCls}
          />
        </Field>
        <Field label="Повторите пароль" error={errors.confirm}>
          <input
            type="password"
            {...bind("confirm")}
            autoComplete="new-password"
            required
            className={inputCls}
          />
        </Field>

        {formError && (
          <p role="alert" className="text-sm text-red-400">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-b from-accent-light via-accent to-accent-strong px-6 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-60"
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          Зарегистрироваться
        </button>
      </form>
    </AuthShell>
  );
}
