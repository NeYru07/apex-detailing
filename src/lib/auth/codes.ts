import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import type { CodePurpose } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

const hashCode = (email: string, purpose: CodePurpose, code: string) =>
  createHmac("sha256", process.env.SESSION_SECRET ?? "")
    .update(`${email}|${purpose}|${code}`)
    .digest("hex");

type Issued = { ok: true; code: string } | { ok: false; retryInSec: number };

export async function issueCode(args: {
  email: string;
  purpose: CodePurpose;
  adminId?: string;
}): Promise<Issued> {
  const { email, purpose, adminId } = args;

  const last = await prisma.verificationCode.findFirst({
    where: { email, purpose },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (last) {
    const wait = last.createdAt.getTime() + RESEND_COOLDOWN_MS - Date.now();
    if (wait > 0) return { ok: false, retryInSec: Math.ceil(wait / 1000) };
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0"); // криптостойкий генератор
  await prisma.$transaction([
    prisma.verificationCode.deleteMany({ where: { email, purpose } }),
    prisma.verificationCode.create({
      data: {
        email,
        purpose,
        adminId,
        codeHash: hashCode(email, purpose, code),
        expiresAt: new Date(Date.now() + TTL_MS),
      },
    }),
  ]);
  return { ok: true, code };
}

/** Одноразовая проверка. Попытка списывается ДО сравнения, поэтому параллельным перебором лимит не обойти */
export async function consumeCode(args: {
  email: string;
  purpose: CodePurpose;
  code: string;
  adminId?: string;
}): Promise<boolean> {
  const { email, purpose, code, adminId } = args;

  try {
    const row = await prisma.verificationCode.findFirst({
      where: {
        email,
        purpose,
        expiresAt: { gt: new Date() },
        ...(adminId ? { adminId } : {}),
      },
      orderBy: { createdAt: "desc" },
    });
    if (!row) return false;

    const { attempts } = await prisma.verificationCode.update({
      where: { id: row.id },
      data: { attempts: { increment: 1 } },
      select: { attempts: true },
    });
    if (attempts > MAX_ATTEMPTS) {
      await prisma.verificationCode.deleteMany({ where: { id: row.id } });
      return false;
    }

    const expected = Buffer.from(row.codeHash, "hex");
    const actual = Buffer.from(hashCode(email, purpose, code), "hex");
    const ok =
      expected.length === actual.length && timingSafeEqual(expected, actual);
    if (ok)
      await prisma.verificationCode.deleteMany({ where: { email, purpose } });
    return ok;
  } catch {
    return false;
  }
}
