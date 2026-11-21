"use client";

import { useLayoutEffect, useRef, useState } from "react";

export function formatRuPhone(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (!digits) return "";

  if (digits[0] === "8") digits = `7${digits.slice(1)}`;
  else if (digits[0] !== "7") digits = `7${digits}`;

  const rest = digits.slice(1, 11);
  let out = "+7";
  if (rest.length > 0) out += ` (${rest.slice(0, 3)}`;
  if (rest.length > 3) out += `) ${rest.slice(3, 6)}`;
  if (rest.length > 6) out += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) out += `-${rest.slice(8, 10)}`;
  return out;
}

function caretAfterDigits(formatted: string, n: number): number {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i]!) && ++seen === n) return i + 1;
  }
  return formatted.length;
}

interface Props {
  name: string;
  className?: string;
  required?: boolean;
}

export function PhoneInput({ name, className, required }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  const [value, setValue] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value;
    const pos = e.target.selectionStart ?? raw.length;

    const rawDigits = raw.replace(/\D/g, "");
    const prefixAdded =
      rawDigits.length > 0 && rawDigits[0] !== "7" && rawDigits[0] !== "8";
    const digitsBeforeCaret =
      raw.slice(0, pos).replace(/\D/g, "").length + (prefixAdded ? 1 : 0);

    const next = formatRuPhone(raw);
    pendingCaret.current =
      pos >= raw.length ? null : caretAfterDigits(next, digitsBeforeCaret);
    setValue(next);
  }

  useLayoutEffect(() => {
    if (pendingCaret.current != null && ref.current) {
      ref.current.setSelectionRange(pendingCaret.current, pendingCaret.current);
      pendingCaret.current = null;
    }
  }, [value]);

  return (
    <input
      ref={ref}
      name={name}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder="+7 (999) 123-45-67"
      maxLength={18}
      required={required}
      value={value}
      onChange={handleChange}
      className={className}
    />
  );
}
