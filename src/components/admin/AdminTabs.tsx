import Link from "next/link";

const TABS = [
  { key: "bookings", label: "Записи в бокс", href: "/d-panel" },
  { key: "content", label: "Портфолио и услуги", href: "/d-panel?tab=content" },
] as const;

export function AdminTabs({
  active,
  newCount,
}: {
  active: "bookings" | "content";
  newCount: number;
}) {
  return (
    <nav
      aria-label="Разделы админки"
      className="glass inline-flex gap-1 rounded-full p-1.5"
    >
      {TABS.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          aria-current={t.key === active ? "page" : undefined}
          className={`rounded-full px-5 py-2 text-sm transition ${
            t.key === active
              ? "bg-accent/15 text-white ring-1 ring-accent/40"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          {t.label}
          {t.key === "bookings" && newCount > 0 && (
            <span className="ml-2 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-zinc-950">
              {newCount}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}
