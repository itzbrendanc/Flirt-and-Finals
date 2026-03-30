import Link from "next/link";
import { ArrowRight, Heart, MessageCircleHeart, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Logo } from "@/components/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const highlights = [
  {
    icon: ShieldCheck,
    title: "Verified-only discovery",
    description: "Students upload campus or government ID, then only approved members can swipe, match, and chat."
  },
  {
    icon: MessageCircleHeart,
    title: "Romance meets real connection",
    description: "Mutual interest unlocks private chat with read receipts, reactions, and shared-campus context."
  },
  {
    icon: Users,
    title: "Build circles, not just matches",
    description: "Make friends, see mutuals, and join social or study groups centered on your college and interests."
  }
];

export default function HomePage() {
  return (
    <main className="heart-grid min-h-screen overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-6 lg:px-8">
        <header className="flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <Link href="/sign-in" className="text-sm text-white/75 transition hover:text-white">
              Sign in
            </Link>
            <Link href="/sign-up">
              <Button>Join now</Button>
            </Link>
          </div>
        </header>

        <section className="grid flex-1 items-center gap-14 py-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Badge className="border-accent/30 bg-accent/15 text-accent">
              Futuristic campus dating and social discovery
            </Badge>
            <h1 className="mt-6 max-w-4xl font-display text-5xl leading-tight text-white md:text-7xl">
              Meet verified people on campus who actually match your energy.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/70">
              Flirt and Fianls combines trusted identity verification, heart-led matching, friend circles,
              and real-time chat in one neon-lit social experience designed for college life.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/sign-up">
                <Button>
                  Create profile
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/sign-in">
                <Button variant="secondary">View the experience</Button>
              </Link>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="glass-panel rounded-[1.5rem] border border-white/10 p-4">
                <p className="font-display text-3xl text-white">100%</p>
                <p className="mt-2 text-sm text-white/60">Verified-first swiping for safer connections</p>
              </div>
              <div className="glass-panel rounded-[1.5rem] border border-white/10 p-4">
                <p className="font-display text-3xl text-white">Realtime</p>
                <p className="mt-2 text-sm text-white/60">Messaging, notifications, and social momentum</p>
              </div>
              <div className="glass-panel rounded-[1.5rem] border border-white/10 p-4">
                <p className="font-display text-3xl text-white">Premium</p>
                <p className="mt-2 text-sm text-white/60">Likes-you, boosts, and unlimited discovery</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-10 -top-10 h-32 w-32 animate-float rounded-full bg-accent/20 blur-3xl" />
            <div className="absolute -bottom-8 right-2 h-40 w-40 animate-pulseGlow rounded-full bg-electric/20 blur-3xl" />
            <div className="glass-panel relative overflow-hidden rounded-[2rem] border border-white/10 p-6 shadow-neon">
              <div className="mb-5 flex items-center justify-between">
                <Badge className="border-success/30 bg-success/15 text-success">Live profile preview</Badge>
                <Heart className="h-5 w-5 text-accent" />
              </div>
              <div className="rounded-[1.75rem] bg-[url('https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center p-5">
                <div className="h-[420px] rounded-[1.5rem] bg-gradient-to-t from-slate-950 via-slate-950/10 to-transparent p-5">
                  <div className="flex h-full flex-col justify-end">
                    <div className="max-w-sm rounded-[1.5rem] border border-white/10 bg-slate-950/70 p-5 backdrop-blur">
                      <p className="font-display text-3xl text-white">Nina, 20</p>
                      <p className="mt-1 text-sm text-white/65">USC • Junior • Architecture</p>
                      <p className="mt-3 text-sm leading-6 text-white/75">
                        Loves design studios, soft-launch playlists, and coffee walks that turn into hours.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {["Design", "House music", "Museum dates", "Pilates"].map((item) => (
                          <Badge key={item}>{item}</Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4">
                      <Icon className="h-5 w-5 text-accent" />
                      <p className="mt-3 font-medium text-white">{item.title}</p>
                      <p className="mt-2 text-sm leading-6 text-white/60">{item.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
