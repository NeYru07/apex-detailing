import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/auth/LoginForm";
import { ensureOwner } from "@/lib/auth/owner";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Вход",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  await ensureOwner();
  if (await getSession()) redirect("/d-panel");
  return (
    <div className="grid min-h-dvh place-items-center px-6 py-10">
      <LoginForm />
    </div>
  );
}
