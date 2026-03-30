import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { getCurrentSession } from "@/lib/auth";

export default async function AuthenticatedLayout({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentSession();
  if (!user) {
    redirect("/sign-in");
  }

  return <AppShell>{children}</AppShell>;
}
