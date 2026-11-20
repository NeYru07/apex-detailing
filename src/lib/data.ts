import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { PACKAGES } from "@/lib/packages";
import { totalPrice } from "@/lib/pricing";
import type { PortfolioCategorySlug } from "@/lib/categories";

export const getPackages = cache(async () => {
  const titles = [...new Set(PACKAGES.flatMap((p) => p.services))];
  const services = await prisma.service.findMany({
    where: { title: { in: titles } },
  });
  const byTitle = new Map(services.map((s) => [s.title, s]));

  return PACKAGES.map((pkg) => {
    const found = pkg.services.flatMap((t) => byTitle.get(t) ?? []);
    const from =
      found.length === pkg.services.length ? totalPrice(found, 1) : null;
    return { ...pkg, from };
  });
});

export const getLatestCases = cache((limit: number) =>
  prisma.portfolioCase.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
  }),
);

export const getServices = cache(() =>
  prisma.service.findMany({
    orderBy: [{ category: "asc" }, { priceClass1: "asc" }],
  }),
);

export const getCases = cache((category?: PortfolioCategorySlug) =>
  prisma.portfolioCase.findMany({
    where: category ? { category } : undefined,
    orderBy: { createdAt: "desc" },
    take: 60,
  }),
);
