export const BOOKING_STATUSES = [
  "NEW",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELED",
] as const;
export type BookingStatusValue = (typeof BOOKING_STATUSES)[number];

export const BOOKING_STATUS_META: Record<
  BookingStatusValue,
  { label: string; dot: string }
> = {
  NEW: { label: "Новая", dot: "bg-accent" },
  CONFIRMED: { label: "Подтверждена", dot: "bg-lime-400" },
  IN_PROGRESS: { label: "В работе", dot: "bg-amber-400" },
  COMPLETED: { label: "Завершена", dot: "bg-emerald-400" },
  CANCELED: { label: "Отменена", dot: "bg-zinc-500" },
};
