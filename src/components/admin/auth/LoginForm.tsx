"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login, type LoginState } from "@/app/d-panel/auth-actions";
import { inputCls } from "../ui";
import { AuthShell } from "./AuthShell";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    {},
  );

  return (
    <AuthShell
      title="Вход в панель"
      footer={
        <p>
          Нет доступа?{" "}
          <Link
            href="/d-panel/register"
            className="text-accent hover:underline"
          >
            Регистрация
          </Link>
        </p>
      }
    >
      <form action={formAction} className="space-y-4">
        <input
          name="identifier"
          autoComplete="username"
          placeholder="Логин или почта"
          required
          autoFocus
          aria-label="Логин или почта"
          className={inputCls}
        />
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="Пароль"
          required
          aria-label="Пароль"
          className={inputCls}
        />

        {state.error && (
          <p role="alert" className="text-sm text-red-400">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-b from-accent-light via-accent to-accent-strong px-6 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-60"
        >
          {pending && <Loader2 className="size-4 animate-spin" />}
          Войти
        </button>
        <Link
          href="/d-panel/forgot"
          className="block text-center text-sm text-zinc-400 transition hover:text-accent"
        >
          Забыли пароль?
        </Link>
      </form>
    </AuthShell>
  );
}
