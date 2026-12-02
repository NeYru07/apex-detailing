import { Lock } from "lucide-react";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="glass w-full max-w-md space-y-6 rounded-3xl p-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/20">
          <Lock className="size-5" aria-hidden />
        </span>
        <h1 className="font-display text-lg">{title}</h1>
        {subtitle && <p className="text-sm text-zinc-400">{subtitle}</p>}
      </div>
      {children}
      {footer && (
        <div className="border-t border-white/10 pt-5 text-center text-sm text-zinc-400">
          {footer}
        </div>
      )}
    </div>
  );
}
