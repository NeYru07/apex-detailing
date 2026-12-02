import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

const keyOf = (scope: string, value: string) =>
  createHash("sha256")
    .update(`${scope}|${value}|${process.env.SESSION_SECRET}`)
    .digest("hex");

export async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-real-ip") ??
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

/** true: лимит исчерпан */
export async function isLimited(
  scope: string,
  value: string,
  max: number,
  windowMs: number,
): Promise<boolean> {
  const count = await prisma.rateLimitHit.count({
    where: {
      scope,
      key: keyOf(scope, value),
      createdAt: { gte: new Date(Date.now() - windowMs) },
    },
  });
  return count >= max;
}

export async function recordHit(scope: string, value: string): Promise<void> {
  await prisma.rateLimitHit.create({
    data: { scope, key: keyOf(scope, value) },
  });
  // изредка чистим старые записи
  if (Math.random() < 0.01) {
    await prisma.rateLimitHit.deleteMany({
      where: { createdAt: { lt: new Date(Date.now() - 24 * 3600 * 1000) } },
    });
  }
}

export async function clearHits(scope: string, value: string): Promise<void> {
  await prisma.rateLimitHit.deleteMany({
    where: { scope, key: keyOf(scope, value) },
  });
}
