import "server-only";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "./password";
import { emailField, usernameField } from "./validation";

export async function ensureOwner(): Promise<void> {
  if (await prisma.admin.count({ where: { role: "OWNER" } })) return;

  const { OWNER_USERNAME, OWNER_EMAIL, OWNER_PASSWORD } = process.env;
  const username = usernameField.safeParse(OWNER_USERNAME);
  const email = emailField.safeParse(OWNER_EMAIL);
  if (
    !username.success ||
    !email.success ||
    !OWNER_PASSWORD ||
    OWNER_PASSWORD.length < 12
  ) {
    console.error(
      "[auth] Задайте OWNER_USERNAME, OWNER_EMAIL и OWNER_PASSWORD (от 12 символов)",
    );
    return;
  }

  try {
    // освобождаем имя и почту, если их занял незавершённый регистрант
    await prisma.admin.deleteMany({
      where: {
        status: "UNVERIFIED",
        OR: [{ username: username.data }, { email: email.data }],
      },
    });
    await prisma.admin.create({
      data: {
        username: username.data,
        email: email.data,
        passwordHash: await hashPassword(OWNER_PASSWORD),
        role: "OWNER",
        status: "ACTIVE",
      },
    });
  } catch (e) {
    console.error("[auth] Не удалось создать владельца", e);
  }
}
