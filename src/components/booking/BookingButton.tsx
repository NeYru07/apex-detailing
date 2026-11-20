"use client";

import { useBooking, type BookingPrefill } from "./BookingProvider";

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  prefill?: BookingPrefill;
}

export function BookingButton({ prefill, children, onClick, ...rest }: Props) {
  const { openBooking } = useBooking();
  return (
    <button
      type="button"
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        openBooking(prefill);
      }}
    >
      {children}
    </button>
  );
}
