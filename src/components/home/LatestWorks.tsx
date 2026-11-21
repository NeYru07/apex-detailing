import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { categoryLabel } from "@/lib/categories";
import { getLatestCases } from "@/lib/data";
import { WorksSlider } from "./WorksSlider";

export async function LatestWorks() {
  const cases = await getLatestCases(8);
  if (cases.length === 0) return null;

  const slides = cases.map((c) => ({
    id: c.id,
    carTitle: c.carTitle,
    categoryLabel: categoryLabel(c.category),
    workSummary: c.workSummary,
    imageUrl: c.imageUrl,
    href: `/portfolio?category=${encodeURIComponent(c.category)}`,
  }));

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

      <Reveal className="mt-14">
        <WorksSlider slides={slides} />
      </Reveal>
    </section>
  );
}
