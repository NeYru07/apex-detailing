"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Images, Inbox, Tags, UserCog, Users } from "lucide-react";

interface Props {
  newBookings: number;
  pendingAdmins: number;
  isOwner: boolean;
}

export function AdminNav({ newBookings, pendingAdmins, isOwner }: Props) {
  const pathname = usePathname();

  const links = [
    {
      href: "/d-panel",
      label: "Записи в бокс",
      icon: Inbox,
      exact: true,
      badge: newBookings,
    },
    {
      href: "/d-panel/services",
      label: "Услуги и цены",
      icon: Tags,
      exact: false,
      badge: 0,
    },
    {
      href: "/d-panel/portfolio",
      label: "Портфолио",
      icon: Images,
      exact: false,
      badge: 0,
    },
    ...(isOwner
      ? [
          {
            href: "/d-panel/admins",
            label: "Администраторы",
            icon: Users,
            exact: false,
            badge: pendingAdmins,
          },
        ]
      : []),
    {
      href: "/d-panel/profile",
      label: "Профиль",
      icon: UserCog,
      exact: false,
      badge: 0,
    },
  ];

  return (
    <nav
      aria-label="Разделы админки"
      className="glass inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5"
    >
      {links.map(({ href, label, icon: Icon, exact, badge }) => {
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
            {badge > 0 && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-zinc-950">
                {badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
