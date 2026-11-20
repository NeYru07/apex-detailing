import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { categoryLabel } from "@/lib/categories";
import { getLatestCases } from "@/lib/data";
import { CoverImage } from "../ui/CoverImage";

export async function LatestWorks() {
  const cases = await getLatestCases(4);
  if (cases.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          eyebrow="Свежие работы"
          title="Последние автомобили в боксе"
        />
        <Reveal>
          <Link
            href="/portfolio"
            className="group inline-flex items-center gap-2 text-sm text-zinc-300 transition hover:text-accent"
          >
            Всё портфолио
            <ArrowRight className="size-4 transition group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cases.map((c, i) => (
          <Reveal key={c.id} delay={i * 0.08}>
            <Link
              href={`/portfolio?category=${encodeURIComponent(c.category)}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-3xl border border-white/10 bg-zinc-900"
            >
              <CoverImage
                src={c.imageUrl}
                alt={c.carTitle}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition duration-700 group-hover:scale-105"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/30 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <span className="glass rounded-full px-3 py-1 text-[11px] text-zinc-200">
                  {categoryLabel(c.category)}
                </span>
                <h3 className="mt-3 font-display text-lg">{c.carTitle}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-zinc-400">
                  {c.workSummary}
                </p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
