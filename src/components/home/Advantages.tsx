import { Camera, Gem, Lock, ShieldCheck } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

const ITEMS = [
  {
    icon: Gem,
    title: "Материалы премиум-класса",
    text: "Работаем с плёнками Llumar, SunTek и Krytex: они не желтеют и не мутнеют.",
  },
  {
    icon: ShieldCheck,
    title: "Гарантия до 5 лет",
    text: "Письменные гарантийные условия на работы и материалы.",
  },
  {
    icon: Lock,
    title: "Охраняемый бокс",
    text: "Автомобиль находится под охраной весь срок работ.",
  },
  {
    icon: Camera,
    title: "Фотоотчёт на каждом этапе",
    text: "Видите состояние авто при приёмке, в процессе и перед выдачей.",
  },
];

export function Advantages() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <SectionHeading eyebrow="Почему APEX" title="Прозрачно на каждом шаге" />
      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {ITEMS.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.08} className="h-full">
            <SpotlightCard>
              <div className="p-7">
                <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/20">
                  <Icon className="size-6" />
                </span>
                <h3 className="mt-6 font-display text-base">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                  {text}
                </p>
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
