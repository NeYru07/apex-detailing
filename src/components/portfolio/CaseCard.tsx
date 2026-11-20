import Image from "next/image";
import { Clock, Layers } from "lucide-react";
import type { PortfolioCase } from "@/generated/prisma/client";
import { BookingButton } from "@/components/booking/BookingButton";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { categoryLabel } from "@/lib/categories";
import { CoverImage } from "../ui/CoverImage";

export function CaseCard({ item }: { item: PortfolioCase }) {
  const label = categoryLabel(item.category);
  const topic = `Хочу так же: ${label} (${item.carTitle})`.slice(0, 120);

  return (
    <SpotlightCard>
      <article className="flex h-full flex-col">
        <div className="relative aspect-[4/3] overflow-hidden">
          tsx
          <CoverImage
            src={item.imageUrl}
            alt={`${item.carTitle}: ${label}`}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-zinc-950/70 via-transparent to-transparent"
          />
          <span className="glass absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] text-zinc-200">
            {label}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-display text-lg">{item.carTitle}</h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            {item.workSummary}
          </p>

          <dl className="mt-5 space-y-2 text-sm text-zinc-400">
            <div className="flex items-start gap-2.5">
              <dt className="sr-only">Материалы</dt>
              <Layers
                className="mt-0.5 size-4 shrink-0 text-accent"
                aria-hidden
              />
              <dd>{item.materials}</dd>
            </div>
            {item.duration && (
              <div className="flex items-start gap-2.5">
                <dt className="sr-only">Срок выполнения</dt>
                <Clock
                  className="mt-0.5 size-4 shrink-0 text-accent"
                  aria-hidden
                />
                <dd>{item.duration}</dd>
              </div>
            )}
          </dl>

          <div className="mt-auto pt-6">
            <BookingButton
              prefill={{ topic }}
              className="w-full rounded-xl bg-white/10 px-5 py-3 text-sm font-medium transition hover:bg-accent hover:text-zinc-950"
            >
              Хочу так же
            </BookingButton>
          </div>
        </div>
      </article>
    </SpotlightCard>
  );
}
