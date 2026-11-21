import { prisma } from "@/lib/prisma";
import type { BookingStatusValue } from "@/lib/booking-status";
import { BookingsTable } from "./BookingsTable";

const dateFmt = new Intl.DateTimeFormat("ru-RU", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Moscow",
});

export async function BookingsTab() {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <BookingsTable
      rows={bookings.map((b) => ({
        id: b.id,
        customerName: b.customerName,
        phone: b.phone,
        carModel: b.carModel,
        selectedServices: b.selectedServices,
        estimatedPrice: b.estimatedPrice,
        status: b.status as BookingStatusValue,
        createdAtLabel: dateFmt.format(b.createdAt),
      }))}
    />
  );
}
