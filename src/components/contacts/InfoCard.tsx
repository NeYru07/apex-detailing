import type { LucideIcon } from "lucide-react";

export function InfoCard({
  icon: Icon,
  title,
  children,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="glass flex gap-4 rounded-2xl p-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent ring-1 ring-accent/20">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <h3 className="text-xs uppercase tracking-[0.2em] text-zinc-500">
          {title}
        </h3>
        <div className="mt-1.5 text-sm text-zinc-200">{children}</div>
      </div>
    </div>
  );
}
