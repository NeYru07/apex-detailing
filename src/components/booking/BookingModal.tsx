"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { BookingForm } from "./BookingForm";
import type { BookingPrefill } from "./BookingProvider";

export function BookingModal({
  open,
  prefill,
  onClose,
}: {
  open: boolean;
  prefill: BookingPrefill;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const hasServices = (prefill.serviceIds?.length ?? 0) > 0;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-transparent p-0 text-zinc-100 open:animate-modal-in"
      aria-labelledby="booking-title"
    >
      <div className="glass relative rounded-3xl p-6 shadow-2xl shadow-black/60 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-4 top-4 rounded-full p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
        >
          <X className="size-5" />
        </button>

        <header className="mb-5 pr-8">
          <h2 id="booking-title" className="font-display text-xl">
            {hasServices ? "Записаться на расчёт" : "Записаться в бокс"}
          </h2>
          {prefill.topic && !hasServices && (
            <p className="mt-1 text-sm text-accent">{prefill.topic}</p>
          )}
        </header>

        <BookingForm prefill={prefill} onDone={onClose} />
      </div>
    </dialog>
  );
}
