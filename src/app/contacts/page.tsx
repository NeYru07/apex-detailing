import type { Metadata } from "next";
import {
  CheckCircle2,
  Clock,
  FileText,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { BookingButton } from "@/components/booking/BookingButton";
import { InfoCard } from "@/components/contacts/InfoCard";
import { MapEmbed } from "@/components/contacts/MapEmbed";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "О студии и контакты",
  description:
    "Адрес бокса, график работы, материалы, условия гарантии и реквизиты APEX DETAILING.",
};

const MATERIALS = [
  {
    name: "Llumar",
    text: "Защитные плёнки для кузова. Подбираем линейку под задачу: от зон риска до полной оклейки.",
  },
  {
    name: "SunTek",
    text: "Полиуретановые плёнки премиум-класса для долговременной защиты лакокрасочного покрытия.",
  },
  {
    name: "Krytex",
    text: "Материалы для защитной оклейки и обработки автомобиля, которые мы применяем в работе.",
  },
];

const WARRANTY = {
  covered: [
    "Отслоение плёнки и дефекты монтажа",
    "Пожелтение и помутнение материала",
    "Недостатки полировки и нанесения покрытий",
  ],
  excluded: [
    "Механические повреждения: сколы, порезы, ДТП",
    "Нарушение правил ухода и мойки",
    "Самостоятельное вмешательство в покрытие",
  ],
  keep: [
    "Первую мойку делайте не раньше, чем через неделю после работ",
    "Используйте бесконтактную или мягкую мойку и pH-нейтральную химию",
    "Проходите контрольный осмотр в студии",
  ],
};

export default function ContactsPage() {
  return (
    <div className="mx-auto max-w-7xl px-6 pb-28 pt-36">
      <Reveal>
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-accent">
          О студии и контакты
        </p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl font-medium leading-[1.02] sm:text-6xl">
          Приезжайте в бокс{" "}
          <span className="text-zinc-400">или запишитесь онлайн</span>
        </h1>
        <p className="mt-5 max-w-xl text-zinc-400">
          Работаем по предварительной записи: так мы гарантируем место в боксе и
          время на ваш автомобиль.
        </p>
      </Reveal>

      <section className="mt-14 grid gap-6 lg:grid-cols-[420px_1fr]">
        <Reveal className="space-y-4">
          <InfoCard icon={MapPin} title="Адрес">
            <p>
              {SITE.address.city}, {SITE.address.street}
            </p>
            <p className="mt-1 text-zinc-400">{SITE.address.note}</p>
          </InfoCard>

          <InfoCard icon={Phone} title="Телефон">
            <a
              href={`tel:${SITE.phone.href}`}
              className="transition hover:text-accent"
            >
              {SITE.phone.display}
            </a>
          </InfoCard>

          <InfoCard icon={Mail} title="Почта">
            <a
              href={`mailto:${SITE.email}`}
              className="transition hover:text-accent"
            >
              {SITE.email}
            </a>
          </InfoCard>

          <InfoCard icon={Clock} title="График работы">
            <dl className="space-y-1">
              {SITE.schedule.map((row) => (
                <div key={row.days} className="flex justify-between gap-4">
                  <dt className="text-zinc-400">{row.days}</dt>
                  <dd>{row.hours}</dd>
                </div>
              ))}
            </dl>
          </InfoCard>

          <BookingButton
            prefill={{ topic: "Консультация" }}
            className="btn-shine w-full rounded-2xl bg-linear-to-b from-accent to-accent-strong px-6 py-4 text-sm font-semibold text-zinc-950 transition active:scale-[0.98]"
          >
            Записаться в бокс
          </BookingButton>
        </Reveal>

        <Reveal delay={0.1}>
          <MapEmbed />
        </Reveal>
      </section>

      <section className="mt-28">
        <SectionHeading
          eyebrow="Материалы"
          title="Работаем с проверенными брендами"
          subtitle="Материал подбираем под автомобиль и бюджет: честно объясняем разницу между вариантами."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {MATERIALS.map((m, i) => (
            <Reveal key={m.name} delay={i * 0.08} className="h-full">
              <SpotlightCard>
                <div className="p-7">
                  <p className="font-display text-2xl tracking-wide">
                    {m.name}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-zinc-400">
                    {m.text}
                  </p>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mt-28">
        <SectionHeading
          eyebrow="Гарантия"
          title="Гарантия на работы до 5 лет"
          subtitle="Срок зависит от материала и вида работ и фиксируется в договоре."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <WarrantyCard
            icon={CheckCircle2}
            tone="accent"
            title="Что покрывает гарантия"
            items={WARRANTY.covered}
          />
          <WarrantyCard
            icon={XCircle}
            tone="muted"
            title="Что не покрывается"
            items={WARRANTY.excluded}
          />
          <WarrantyCard
            icon={ShieldCheck}
            tone="accent"
            title="Как сохранить гарантию"
            items={WARRANTY.keep}
          />
        </div>
      </section>

      <section className="mt-28">
        <Reveal>
          <div className="glass rounded-3xl p-8">
            <h2 className="flex items-center gap-3 font-display text-xl">
              <FileText className="size-5 text-accent" aria-hidden />
              Реквизиты
            </h2>
            <dl className="mt-6 grid gap-x-10 gap-y-4 text-sm sm:grid-cols-2">
              {SITE.requisites.map((r) => (
                <div
                  key={r.label}
                  className="flex flex-col gap-1 border-b border-white/5 pb-3"
                >
                  <dt className="text-xs uppercase tracking-[0.2em] text-zinc-500">
                    {r.label}
                  </dt>
                  <dd className="text-zinc-200">{r.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

function WarrantyCard({
  icon: Icon,
  tone,
  title,
  items,
}: {
  icon: typeof ShieldCheck;
  tone: "accent" | "muted";
  title: string;
  items: string[];
}) {
  return (
    <Reveal className="h-full">
      <SpotlightCard>
        <div className="p-7">
          <h3 className="font-display text-base">{title}</h3>
          <ul className="mt-5 space-y-3 text-sm text-zinc-300">
            {items.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <Icon
                  className={`mt-0.5 size-4 shrink-0 ${tone === "accent" ? "text-accent" : "text-zinc-500"}`}
                  aria-hidden
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </SpotlightCard>
    </Reveal>
  );
}
