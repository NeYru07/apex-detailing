"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Images, Inbox, Tags } from "lucide-react";

const LINKS = [
  { href: "/d-panel", label: "Записи в бокс", icon: Inbox, exact: true },
  {
    href: "/d-panel/services",
    label: "Услуги и цены",
    icon: Tags,
    exact: false,
  },
  {
    href: "/d-panel/portfolio",
    label: "Портфолио",
    icon: Images,
    exact: false,
  },
] as const;

export function AdminNav({ newCount }: { newCount: number }) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Разделы админки"
      className="glass inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5"
    >
      {LINKS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2 text-sm transition ${
              active
                ? "bg-accent/15 text-white ring-1 ring-accent/40"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Icon className="size-4" aria-hidden />
            {label}
            {href === "/d-panel" && newCount > 0 && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-zinc-950">
                {newCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
