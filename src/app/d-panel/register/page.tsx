import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RegisterFlow } from "@/components/admin/auth/RegisterFlow";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Регистрация",
  robots: { index: false, follow: false },
};

export default async function RegisterPage() {
  if (await getSession()) redirect("/d-panel");
  return (
    <div className="grid min-h-dvh place-items-center px-6 py-10">
      <RegisterFlow />
    </div>
  );
}
