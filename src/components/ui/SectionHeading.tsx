import { Reveal } from "./Reveal";
import { RevealText } from "./RevealText";

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="max-w-2xl">
      <Reveal>
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-accent">
          {eyebrow}
        </p>
      </Reveal>
      <h2 className="mt-4 font-serif text-4xl font-medium leading-[1.05] sm:text-5xl">
        <RevealText text={title} />
      </h2>
      {subtitle && (
        <Reveal delay={0.15}>
          <p className="mt-4 text-zinc-400">{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}
