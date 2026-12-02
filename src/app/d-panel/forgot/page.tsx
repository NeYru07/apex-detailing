import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ForgotFlow } from "@/components/admin/auth/ForgotFlow";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Восстановление пароля",
  robots: { index: false, follow: false },
};

export default async function ForgotPage() {
  if (await getSession()) redirect("/d-panel");
  return (
    <div className="grid min-h-dvh place-items-center px-6 py-10">
      <ForgotFlow />
    </div>
  );
}
