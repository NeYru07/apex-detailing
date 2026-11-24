import type { Metadata } from "next";
import { Calculator } from "@/components/services/Calculator";
import { PriceList } from "@/components/services/PriceList";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getServices } from "@/lib/data";

export const metadata: Metadata = {
  title: "Услуги и цены",
  description:
    "Калькулятор стоимости защитной и цветной оклейки, мойки, полировки, керамики и шумоизоляции по классу автомобиля. Прайс-лист.",
};

export default async function ServicesPage() {
  const services = await getServices();

  return (
    <div className="mx-auto max-w-7xl px-6 pb-28 pt-36">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          Услуги и цены
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl font-medium leading-[1.02] sm:text-6xl">
          Рассчитайте стоимость{" "}
          <span className="text-zinc-400">для вашего автомобиля</span>
        </h1>
        <p className="mt-5 max-w-xl text-zinc-400">
          Выберите класс автомобиля и нужные услуги. Сумма и срок пересчитаются
          сразу.
        </p>
      </Reveal>

      <div className="mt-14">
        {services.length > 0 ? (
          <Calculator services={services} />
        ) : (
          <p className="glass rounded-2xl p-8 text-zinc-400">
            Прайс обновляется. Загляните позже или оставьте заявку.
          </p>
        )}
      </div>

      {services.length > 0 && (
        <section className="mt-28">
          <SectionHeading
            eyebrow="Прайс-лист"
            title="Все цены в одной таблице"
            subtitle="Стоимость зависит от класса автомобиля. Точная цена определяется после осмотра."
          />
          <div className="mt-12">
            <PriceList services={services} />
          </div>
        </section>
      )}
    </div>
  );
}
