"use client";

import { useActionState } from "react";
import { Loader2, Lock } from "lucide-react";
import { login, type LoginState } from "@/app/d-panel/auth-actions";
import { inputCls } from "./ui";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    {},
  );

  return (
    <form
      action={formAction}
      className="glass w-full max-w-sm space-y-5 rounded-3xl p-8"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/20">
          <Lock className="size-5" aria-hidden />
        </span>
        <h1 className="font-display text-lg">Вход в панель</h1>
      </div>

      <input
        type="password"
        name="password"
        autoComplete="current-password"
        placeholder="Пароль"
        required
        autoFocus
        className={inputCls}
        aria-label="Пароль"
      />

      {state.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-b from-accent to-accent-strong px-6 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-60"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        Войти
      </button>
    </form>
  );
}
