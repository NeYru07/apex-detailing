"use client";

import { useEffect, useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import type { AuthResult } from "@/lib/auth/result";
import { inputCls } from "../ui";

export function CodeField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
      placeholder="••••••"
      aria-label="Код из письма"
      className={`${inputCls} text-center font-mono text-2xl tracking-[0.5em]`}
    />
  );
}

export function CodeStep({
  email,
  verify,
  resend,
  onSuccess,
  submitLabel = "Подтвердить",
}: {
  email: string;
  verify: (code: string) => Promise<AuthResult>;
  resend: () => Promise<AuthResult>;
  onSuccess: () => void;
  submitLabel?: string;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(60);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await verify(code);
      if (result.ok) onSuccess();
      else setError(result.error);
    });
  }

  function sendAgain() {
    setError(null);
    setInfo(null);
    startTransition(async () => {
      const result = await resend();
      if (result.ok) {
        setInfo("Код отправлен повторно");
        setCooldown(60);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-zinc-400">
        Мы отправили 6-значный код на{" "}
        <span className="text-zinc-200">{email}</span>. Он действует 10 минут.
      </p>
      <CodeField value={code} onChange={setCode} />
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      {info && <p className="text-sm text-accent">{info}</p>}

      <button
        type="submit"
        disabled={pending || code.length !== 6}
        className="btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-b from-accent-light via-accent to-accent-strong px-6 py-3 text-sm font-semibold text-zinc-950 disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" />}
        {submitLabel}
      </button>
      <button
        type="button"
        onClick={sendAgain}
        disabled={pending || cooldown > 0}
        className="w-full text-sm text-zinc-400 transition hover:text-accent disabled:cursor-not-allowed disabled:opacity-50"
      >
        {cooldown > 0
          ? `Отправить код ещё раз через ${cooldown} с`
          : "Отправить код ещё раз"}
      </button>
    </form>
  );
}
