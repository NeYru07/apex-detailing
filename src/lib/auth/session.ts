import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import { prisma } from "@/lib/prisma";

const COOKIE = "apex_session";
const TTL_SECONDS = 8 * 60 * 60;

export interface AdminSession {
  id: string;
  username: string;
  email: string;
  role: "OWNER" | "ADMIN";
}

function secretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET должен быть задан и содержать не менее 32 символов",
    );
  }
  return new TextEncoder().encode(secret);
}

export async function createSession(admin: {
  id: string;
  sessionVersion: number;
}): Promise<void> {
  const token = await new SignJWT({ sv: admin.sessionVersion })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(admin.id)
    .setIssuedAt()
    .setExpirationTime(`${TTL_SECONDS}s`)
    .sign(secretKey());

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: TTL_SECONDS,
  });
}

export const getSession = cache(async (): Promise<AdminSession | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
    });
    if (typeof payload.sub !== "string" || typeof payload.sv !== "number")
      return null;

    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        status: true,
        sessionVersion: true,
      },
    });
    if (
      !admin ||
      admin.status !== "ACTIVE" ||
      admin.sessionVersion !== payload.sv
    )
      return null;

    return {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
    };
  } catch {
    return null;
  }
});

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
