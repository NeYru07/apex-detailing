"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  PORTFOLIO_CATEGORIES,
  type PortfolioCategorySlug,
} from "@/lib/categories";

const ITEMS = [
  { slug: null, label: "Все", href: "/portfolio" },
  ...PORTFOLIO_CATEGORIES.map((c) => ({
    slug: c.slug,
    label: c.label,
    href: `/portfolio?category=${c.slug}`,
  })),
] as const;

export function PortfolioFilters({
  active,
}: {
  active: PortfolioCategorySlug | null;
}) {
  return (
    <nav
      aria-label="Фильтр по категориям работ"
      className="-mx-6 overflow-x-auto px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      <ul className="glass inline-flex gap-1 rounded-full p-1.5">
        {ITEMS.map((item) => {
          const isActive = item.slug === active;
          return (
            <li key={item.label}>
              <Link
                href={item.href}
                scroll={false}
                aria-current={isActive ? "page" : undefined}
                className="relative block whitespace-nowrap rounded-full px-5 py-2 text-sm"
              >
                {isActive && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full bg-accent/15 ring-1 ring-accent/40"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span
                  className={`relative transition-colors ${isActive ? "text-white" : "text-zinc-400 hover:text-zinc-200"}`}
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
