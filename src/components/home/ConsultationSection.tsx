import { Phone, Ruler, Wallet } from "lucide-react";
import { BookingForm } from "@/components/booking/BookingForm";
import { Reveal } from "@/components/ui/Reveal";

const POINTS = [
  { icon: Phone, text: "Перезвоним в рабочее время" },
  { icon: Ruler, text: "Подберём комплекс под ваш автомобиль" },
  { icon: Wallet, text: "Назовём точную стоимость и сроки" },
];

export function ConsultationSection() {
  return (
    <section id="consultation" className="mx-auto max-w-7xl px-6 pb-28 pt-12">
      <Reveal>
        <div className="glass relative overflow-hidden rounded-[2rem] p-8 sm:p-12 lg:grid lg:grid-cols-2 lg:gap-16">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-20 -top-20 size-80 rounded-full bg-accent/15 blur-3xl"
          />

          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
              Консультация
            </p>
            <h2 className="mt-4 font-serif text-4xl font-medium leading-[1.05] sm:text-5xl">
              Подберём комплекс под ваш автомобиль
            </h2>
            <ul className="mt-8 space-y-4">
              {POINTS.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-4 text-zinc-300"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-accent/10 text-accent">
                    <Icon className="size-5" />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-10 lg:mt-0">
            <BookingForm
              prefill={{
                topic: "Консультация: подбор комплекса под автомобиль",
              }}
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}
