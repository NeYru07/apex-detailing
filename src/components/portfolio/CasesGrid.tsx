"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { PortfolioCase } from "@/generated/prisma/client";
import { CaseCard } from "./CaseCard";

export function CasesGrid({ cases }: { cases: PortfolioCase[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence mode="popLayout">
        {cases.map((item, i) => (
          <motion.li
            key={item.id}
            layout
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{
              duration: 0.45,
              ease: [0.16, 1, 0.3, 1],
              delay: Math.min(i, 6) * 0.05,
            }}
          >
            <CaseCard item={item} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
