"use client";

import { useState, useTransition } from "react";
import {
  deleteBooking,
  updateBookingStatus,
} from "@/app/d-panel/booking-actions";
import type { ActionResult } from "@/lib/admin-forms";
import {
  BOOKING_STATUS_META,
  BOOKING_STATUSES,
  type BookingStatusValue,
} from "@/lib/booking-status";
import { formatRub } from "@/lib/pricing";
import { ConfirmButton } from "./ui";

export interface BookingRow {
  id: string;
  customerName: string;
  phone: string;
  carModel: string;
  selectedServices: string;
  estimatedPrice: number | null;
  status: BookingStatusValue;
  createdAtLabel: string;
}

export function BookingsTable({ rows }: { rows: BookingRow[] }) {
  if (rows.length === 0) {
    return (
      <p className="glass rounded-2xl p-8 text-zinc-400">Заявок пока нет.</p>
    );
  }

  return (
    <div className="glass overflow-x-auto rounded-3xl">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="text-xs uppercase tracking-wider text-zinc-500">
          <tr>
            {[
              "Создана",
              "Клиент",
              "Телефон",
              "Автомобиль",
              "Услуги",
              "Сумма",
              "Статус",
              "",
            ].map((h) => (
              <th
                key={h || "actions"}
                scope="col"
                className="px-4 py-3 font-medium"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((row) => (
            <Row key={row.id} row={row} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({ row }: { row: BookingRow }) {
  const [status, setStatus] = useState(row.status);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const run = (fn: () => Promise<ActionResult>, onFail?: () => void) =>
    startTransition(async () => {
      setError(null);
      const result = await fn();
      if (!result.ok) {
        setError(result.error);
        onFail?.();
      }
    });

  const changeStatus = (next: BookingStatusValue) => {
    const prev = status;
    setStatus(next);
    run(
      () => updateBookingStatus(row.id, next),
      () => setStatus(prev),
    );
  };

  return (
    <tr
      className={`align-top transition ${pending ? "opacity-60" : "hover:bg-white/[0.03]"}`}
    >
      <td className="whitespace-nowrap px-4 py-4 text-zinc-400">
        {row.createdAtLabel}
      </td>
      <td className="px-4 py-4 font-medium">{row.customerName}</td>
      <td className="whitespace-nowrap px-4 py-4">
        <a href={`tel:${row.phone}`} className="transition hover:text-accent">
          {row.phone}
        </a>
      </td>
      <td className="px-4 py-4">{row.carModel}</td>
      <td className="max-w-xs px-4 py-4 text-zinc-300">
        {row.selectedServices}
      </td>
      <td className="whitespace-nowrap px-4 py-4 tabular-nums">
        {row.estimatedPrice != null ? formatRub(row.estimatedPrice) : "—"}
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
          <span
            className={`size-2 rounded-full ${BOOKING_STATUS_META[status].dot}`}
            aria-hidden
          />
          <select
            value={status}
            disabled={pending}
            onChange={(e) => changeStatus(e.target.value as BookingStatusValue)}
            aria-label={`Статус заявки ${row.customerName}`}
            className="rounded-lg border border-white/10 bg-zinc-900 px-2 py-1.5 text-xs outline-none focus:border-accent/60"
          >
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {BOOKING_STATUS_META[s].label}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <p role="alert" className="mt-1 text-xs text-red-400">
            {error}
          </p>
        )}
      </td>
      <td className="px-4 py-4 text-right">
        <ConfirmButton
          disabled={pending}
          onConfirm={() => run(() => deleteBooking(row.id))}
        >
          Удалить
        </ConfirmButton>
      </td>
    </tr>
  );
}
