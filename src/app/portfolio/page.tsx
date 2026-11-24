import type { Metadata } from "next";
import Link from "next/link";
import { BookingButton } from "@/components/booking/BookingButton";
import { CasesGrid } from "@/components/portfolio/CasesGrid";
import { PortfolioFilters } from "@/components/portfolio/PortfolioFilters";
import { Reveal } from "@/components/ui/Reveal";
import { isCategorySlug } from "@/lib/categories";
import { getCases } from "@/lib/data";

export const metadata: Metadata = {
  title: "Портфолио",
  description:
    "Выполненные работы: защитная оклейка, полировка, керамика, химчистка и шумоизоляция автомобилей.",
};

interface Props {
  searchParams: Promise<{ category?: string | string[] }>;
}

export default async function PortfolioPage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = Array.isArray(params.category)
    ? params.category[0]
    : params.category;
  const category = isCategorySlug(raw) ? raw : undefined;

  const cases = await getCases(category);

  return (
    <div className="mx-auto max-w-7xl px-6 pb-28 pt-36">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          Портфолио
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl font-medium leading-[1.02] sm:text-6xl">
          Наши работы <span className="text-zinc-400">в боксе</span>
        </h1>
        <p className="mt-5 max-w-xl text-zinc-400">
          Реальные автомобили, материалы и сроки. Понравился результат?
          Запишитесь на такую же работу.
        </p>
      </Reveal>

      <div className="mt-10">
        <PortfolioFilters active={category ?? null} />
      </div>

      <div className="mt-10">
        {cases.length > 0 ? (
          <CasesGrid cases={cases} />
        ) : (
          <div className="glass rounded-3xl p-10 text-center">
            <p className="text-zinc-300">В этой категории пока нет работ.</p>
            <Link
              href="/portfolio"
              scroll={false}
              className="mt-4 inline-block text-sm text-accent hover:underline"
            >
              Показать все работы
            </Link>
          </div>
        )}
      </div>

      <Reveal className="mt-20">
        <div className="glass flex flex-col items-start justify-between gap-6 rounded-3xl p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl">Не нашли свой случай?</h2>
            <p className="mt-2 text-sm text-zinc-400">
              Расскажите об автомобиле, и мы подберём решение.
            </p>
          </div>
          <BookingButton
            prefill={{ topic: "Консультация" }}
            className="btn-shine rounded-full bg-linear-to-b from-accent to-accent-strong px-7 py-3.5 text-sm font-semibold text-zinc-950"
          >
            Получить консультацию
          </BookingButton>
        </div>
      </Reveal>
    </div>
  );
}
