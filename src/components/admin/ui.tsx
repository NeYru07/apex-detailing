"use client";

import { useEffect, useState } from "react";

export const inputCls =
  "w-full rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-sm placeholder:text-zinc-500 " +
  "outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20";

export function Field({
  label,
  error,
  className = "",
  children,
}: {
  label: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`flex flex-col gap-1.5 text-sm ${className}`}>
      <span className="text-xs text-zinc-400">{label}</span>
      {children}
      {error && (
        <span role="alert" className="text-xs text-red-400">
          {error}
        </span>
      )}
    </label>
  );
}

export function ConfirmButton({
  onConfirm,
  children,
  disabled,
}: {
  onConfirm: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(t);
  }, [armed]);

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
      className={`rounded-lg px-3 py-1.5 text-xs transition disabled:opacity-50 ${
        armed
          ? "bg-red-500 font-semibold text-white"
          : "text-zinc-400 hover:bg-red-500/10 hover:text-red-400"
      }`}
    >
      {armed ? "Точно удалить?" : children}
    </button>
  );
}
