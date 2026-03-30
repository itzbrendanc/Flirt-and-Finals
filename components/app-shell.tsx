import Link from "next/link";
import { Bell, Crown, Heart, MessageCircleHeart, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { LogoutButton } from "@/components/logout-button";
import { Badge } from "@/components/ui/badge";
import { getCurrentSession } from "@/lib/auth";

const navItems = [
  { href: "/app/discover", label: "Discover", icon: Heart },
  { href: "/app/matches", label: "Matches", icon: MessageCircleHeart },
  { href: "/app/friends", label: "Friends", icon: Users },
  { href: "/app/groups", label: "Groups", icon: Sparkles },
  { href: "/app/profile", label: "Profile", icon: ShieldCheck },
  { href: "/app/premium", label: "Premium", icon: Crown }
];

export async function AppShell({
  children
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentSession();

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 lg:px-8">
        <aside className="glass-panel sticky top-6 hidden h-[calc(100vh-3rem)] w-80 flex-col rounded-[2rem] border border-white/10 p-6 shadow-neon lg:flex">
          <Logo />
          <div className="mt-8 rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
            <p className="font-display text-2xl text-white">
              {user?.firstName}, your Flirt and Fianls orbit
            </p>
            <p className="mt-2 text-sm text-white/65">
              Meet new people from {user?.college}, turn sparks into chats, and grow trusted circles.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge className="border-success/30 bg-success/15 text-success">
                {user?.verificationStatus === "APPROVED" ? "Verified" : "Verification pending"}
              </Badge>
              <Badge className="border-electric/30 bg-electric/15 text-electric">
                {user?.premiumPlan === "PREMIUM" ? "Premium live" : "Free plan"}
              </Badge>
            </div>
          </div>
          <nav className="mt-8 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 text-white/75 transition hover:bg-white/10 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
            {user?.role === "ADMIN" ? (
              <Link
                href="/app/admin"
                className="flex items-center gap-3 rounded-2xl px-4 py-3 text-white/75 transition hover:bg-white/10 hover:text-white"
              >
                <Bell className="h-4 w-4" />
                Admin
              </Link>
            ) : null}
          </nav>
          <div className="mt-auto">
            <LogoutButton />
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
