"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { CarClass } from "@/lib/pricing";
import { BookingModal } from "./BookingModal";

export interface BookingPrefill {
  carClass?: CarClass;
  serviceIds?: string[];
  serviceTitles?: string[];
  estimatedPrice?: number;
  topic?: string;
}

interface BookingContextValue {
  openBooking: (prefill?: BookingPrefill) => void;
}

const BookingContext = createContext<BookingContextValue | null>(null);

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{
    open: boolean;
    prefill: BookingPrefill;
    key: number;
  }>({
    open: false,
    prefill: {},
    key: 0,
  });

  const openBooking = useCallback((prefill: BookingPrefill = {}) => {
    setState((s) => ({ open: true, prefill, key: s.key + 1 }));
  }, []);

  const close = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  const value = useMemo(() => ({ openBooking }), [openBooking]);

  return (
    <BookingContext.Provider value={value}>
      {children}
      <BookingModal
        key={state.key}
        open={state.open}
        prefill={state.prefill}
        onClose={close}
      />
    </BookingContext.Provider>
  );
}
