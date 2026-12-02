"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import {
  changePassword,
  changeUsername,
  confirmEmailChange,
  requestEmailChange,
} from "@/app/d-panel/profile-actions";
import type { AuthResult } from "@/lib/auth/result";
import { CodeStep } from "./auth/CodeStep";
import { Field, inputCls } from "./ui";

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="glass space-y-4 rounded-2xl p-6">
      <h3 className="font-display text-base">{title}</h3>
      {children}
    </section>
  );
}

function SaveButton({
  pending,
  children,
}: {
  pending: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-accent-strong disabled:opacity-60"
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Общая логика отправки: результат с ошибками по полям + флаг успеха */
function useSubmit() {
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const run = (fn: () => Promise<AuthResult>, onOk?: () => void) => {
    setErrors({});
    setMessage(null);
    setSaved(false);
    start(async () => {
      const result = await fn();
      if (result.ok) {
        setSaved(true);
        onOk?.();
      } else {
        setErrors(result.fieldErrors ?? {});
        setMessage(result.fieldErrors ? null : result.error);
      }
    });
  };
  return { pending, errors, message, saved, run };
}

export function ProfileForms({
  username,
  email,
}: {
  username: string;
  email: string;
}) {
  return (
    <div className="max-w-2xl space-y-6">
      <h2 className="font-display text-xl">Профиль</h2>
      <UsernameCard current={username} />
      <PasswordCard />
      <EmailCard current={email} />
    </div>
  );
}

function UsernameCard({ current }: { current: string }) {
  const [value, setValue] = useState(current);
  const { pending, errors, message, saved, run } = useSubmit();

  return (
    <Card title="Имя пользователя">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(() => changeUsername({ username: value }));
        }}
        className="space-y-4"
      >
        <Field label="Новое имя" error={errors.username}>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            autoComplete="username"
            className={inputCls}
          />
        </Field>
        {message && (
          <p role="alert" className="text-sm text-red-400">
            {message}
          </p>
        )}
        <div className="flex items-center gap-3">
          <SaveButton pending={pending}>Сохранить</SaveButton>
          {saved && <span className="text-sm text-accent">Сохранено</span>}
        </div>
      </form>
    </Card>
  );
}

function PasswordCard() {
  const empty = { current: "", password: "", confirm: "" };
  const [v, setV] = useState(empty);
  const { pending, errors, message, saved, run } = useSubmit();
  const bind = (key: keyof typeof empty) => ({
    value: v[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
      setV((s) => ({ ...s, [key]: e.target.value })),
  });

  return (
    <Card title="Пароль">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(
            () => changePassword(v),
            () => setV(empty),
          );
        }}
        className="space-y-4"
      >
        <Field label="Текущий пароль" error={errors.current}>
          <input
            type="password"
            {...bind("current")}
            autoComplete="current-password"
            className={inputCls}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Новый пароль (от 10 символов)" error={errors.password}>
            <input
              type="password"
              {...bind("password")}
              autoComplete="new-password"
              className={inputCls}
            />
          </Field>
          <Field label="Повторите пароль" error={errors.confirm}>
            <input
              type="password"
              {...bind("confirm")}
              autoComplete="new-password"
              className={inputCls}
            />
          </Field>
        </div>
        {message && (
          <p role="alert" className="text-sm text-red-400">
            {message}
          </p>
        )}
        <div className="flex items-center gap-3">
          <SaveButton pending={pending}>Сменить пароль</SaveButton>
          {saved && (
            <span className="text-sm text-accent">
              Пароль изменён, на других устройствах вход сброшен
            </span>
          )}
        </div>
      </form>
    </Card>
  );
}

function EmailCard({ current }: { current: string }) {
  const [step, setStep] = useState<"form" | "code" | "done">("form");
  const [newEmail, setNewEmail] = useState("");
  const [password, setPassword] = useState("");
  const { pending, errors, message, run } = useSubmit();

  return (
    <Card title="Почта">
      <p className="text-sm text-zinc-400">
        Сейчас: <span className="text-zinc-200">{current}</span>
      </p>

      {step === "form" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(
              () => requestEmailChange({ email: newEmail, current: password }),
              () => setStep("code"),
            );
          }}
          className="space-y-4"
        >
          <Field label="Новая почта" error={errors.email}>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              autoComplete="email"
              className={inputCls}
            />
          </Field>
          <Field label="Текущий пароль" error={errors.current}>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className={inputCls}
            />
          </Field>
          {message && (
            <p role="alert" className="text-sm text-red-400">
              {message}
            </p>
          )}
          <SaveButton pending={pending}>
            Отправить код на новую почту
          </SaveButton>
        </form>
      )}

      {step === "code" && (
        <CodeStep
          email={newEmail}
          submitLabel="Подтвердить почту"
          verify={(code) => confirmEmailChange({ email: newEmail, code })}
          resend={() =>
            requestEmailChange({ email: newEmail, current: password })
          }
          onSuccess={() => setStep("done")}
        />
      )}

      {step === "done" && (
        <p className="text-sm text-accent">Почта изменена.</p>
      )}
    </Card>
  );
}
