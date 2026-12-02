import type { Metadata } from "next";
import { ProfileForms } from "@/components/admin/ProfileForms";
import { requireAdmin } from "@/lib/auth/guard";

export const metadata: Metadata = {
  title: "Админ-панель: профиль",
  robots: { index: false, follow: false },
};

export default async function ProfilePage() {
  const session = await requireAdmin();
  return <ProfileForms username={session.username} email={session.email} />;
}
