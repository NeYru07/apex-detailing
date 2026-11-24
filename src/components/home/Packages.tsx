import Link from "next/link";
import { Check } from "lucide-react";
import { BookingButton } from "@/components/booking/BookingButton";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { getPackages } from "@/lib/data";
import { formatRub } from "@/lib/pricing";

export async function Packages() {
  const packages = await getPackages();

  return (
    <section id="packages" className="mx-auto max-w-7xl px-6 py-24">
      <SectionHeading
        eyebrow="Популярные комплексы"
        title="Выберите уровень защиты"
        subtitle="Готовые решения под типичные задачи. Точную стоимость и состав подберём под ваш автомобиль."
      />

      <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {" "}
        {packages.map((pkg, i) => (
          <Reveal key={pkg.id} delay={i * 0.1} className="h-full">
            <SpotlightCard
              className={pkg.featured ? "ring-1 ring-accent/40" : ""}
            >
              <div className="flex h-full flex-col p-7">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl">{pkg.title}</h3>
                  {pkg.featured && (
                    <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">
                      Хит
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-zinc-400">{pkg.tagline}</p>

                <ul className="mt-6 space-y-3 text-sm text-zinc-200">
                  {pkg.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-3">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                      {b}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  {pkg.from != null && (
                    <p className="font-display text-2xl">
                      <span className="mr-1.5 text-sm font-normal text-zinc-400">
                        от
                      </span>
                      {formatRub(pkg.from)}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-zinc-500">
                    I класс; цена зависит от автомобиля
                  </p>

                  <BookingButton
                    prefill={{ topic: `Комплекс «${pkg.title}»` }}
                    className="mt-5 w-full rounded-xl bg-white/10 px-5 py-3 text-sm font-medium transition hover:bg-accent hover:text-zinc-950"
                  >
                    Записаться
                  </BookingButton>
                  <Link
                    href="/services"
                    className="mt-3 block text-center text-xs text-zinc-400 transition hover:text-accent"
                  >
                    Рассчитать для моего авто
                  </Link>
                </div>
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
