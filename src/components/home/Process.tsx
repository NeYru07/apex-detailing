import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

const STEPS = [
  {
    title: "Приёмка и осмотр",
    text: "Осматриваем кузов при ярком свете, фиксируем состояние ЛКП и согласуем объём работ.",
  },
  {
    title: "Подготовка",
    text: "Мойка, деконтаминация и подготовка поверхности: от неё зависит результат.",
  },
  {
    title: "Работа в боксе",
    text: "Оклейка, полировка или нанесение керамики в охраняемом помещении.",
  },
  {
    title: "Контроль качества",
    text: "Проверяем стыки и покрытие при разном освещении, делаем итоговые фото.",
  },
  {
    title: "Выдача",
    text: "Показываем фотоотчёт, даём рекомендации по уходу и оформляем гарантию.",
  },
];

export function Process() {
  return (
    <section className="mx-auto grid max-w-7xl gap-14 px-6 py-24 lg:grid-cols-[1fr_1.2fr]">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <SectionHeading
          eyebrow="Этапы работы"
          title="Как проходит работа с автомобилем"
          subtitle="Вы знаете, что происходит с авто, в каждый момент: от приёмки до выдачи."
        />
      </div>

      <ol className="relative space-y-10 border-l border-white/10 pl-10">
        {STEPS.map((step, i) => (
          <li key={step.title} className="relative">
            <Reveal delay={i * 0.05}>
              <span className="glass absolute -left-[3.55rem] top-0 grid size-9 place-items-center rounded-full font-display text-xs text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-lg">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {step.text}
              </p>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
