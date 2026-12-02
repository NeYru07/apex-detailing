"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  confirmPasswordReset,
  requestPasswordReset,
} from "@/app/d-panel/account-actions";
import { Field, inputCls } from "../ui";
import { AuthShell } from "./AuthShell";
import { CodeField } from "./CodeStep";

const backLink = (
  <Link href="/d-panel/login" className="text-accent hover:underline">
    Вернуться ко входу
  </Link>
);

const submitCls =
  "btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-b from-accent-light via-accent to-accent-strong px-6 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50";

export function ForgotFlow() {
  const [step, setStep] = useState<"email" | "reset" | "done">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function requestCode(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    startTransition(async () => {
      const result = await requestPasswordReset({ email });
      if (result.ok) setStep("reset");
      else setFormError(result.error);
    });
  }

  function reset(e: React.FormEvent) {
    e.preventDefault();
    setErrors({});
    setFormError(null);
    startTransition(async () => {
      const result = await confirmPasswordReset({
        email,
        code,
        password,
        confirm,
      });
      if (result.ok) {
        setStep("done");
      } else {
        setErrors(result.fieldErrors ?? {});
        setFormError(result.fieldErrors ? null : result.error);
      }
    });
  }

  if (step === "done") {
    return (
      <AuthShell title="Пароль изменён" footer={backLink}>
        <div className="flex flex-col items-center gap-3 text-center">
          <CheckCircle2 className="size-12 text-accent" aria-hidden />
          <p className="text-sm text-zinc-300">
            Теперь можно войти с новым паролем. На других устройствах вход
            сброшен.
          </p>
        </div>
      </AuthShell>
    );
  }

  if (step === "reset") {
    return (
      <AuthShell title="Новый пароль" footer={backLink}>
        <form onSubmit={reset} className="space-y-4" noValidate>
          <p className="text-sm text-zinc-400">
            Если такой аккаунт есть, мы отправили код на{" "}
            <span className="text-zinc-200">{email}</span>.
          </p>
          <CodeField value={code} onChange={setCode} />
          <Field label="Новый пароль (от 10 символов)" error={errors.password}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className={inputCls}
            />
          </Field>
          <Field label="Повторите пароль" error={errors.confirm}>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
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
            disabled={pending || code.length !== 6}
            className={submitCls}
          >
            {pending && <Loader2 className="size-4 animate-spin" />}
            Сменить пароль
          </button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Восстановление пароля"
      subtitle="Отправим код на почту аккаунта"
      footer={backLink}
    >
      <form onSubmit={requestCode} className="space-y-4" noValidate>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="Почта"
          aria-label="Почта"
          required
          className={inputCls}
        />
        {formError && (
          <p role="alert" className="text-sm text-red-400">
            {formError}
          </p>
        )}
        <button
          type="submit"
          disabled={pending || !email}
          className={submitCls}
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          Получить код
        </button>
      </form>
    </AuthShell>
  );
}
