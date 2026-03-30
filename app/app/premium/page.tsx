import { Crown, Eye, Infinity, Rocket } from "lucide-react";
import { PremiumCheckoutButton } from "@/components/premium-checkout-button";

const features = [
  {
    icon: Eye,
    title: "See who liked you",
    description: "Reveal incoming interest before you swipe."
  },
  {
    icon: Rocket,
    title: "Boost your visibility",
    description: "Jump to the front of your campus feed."
  },
  {
    icon: Infinity,
    title: "Unlimited swipes",
    description: "Browse without the free-tier cap."
  }
];

export default function PremiumPage() {
  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-gradient-to-r from-accent to-electric p-3 text-slate-950">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-display text-4xl text-white">Flirt and Fianls Premium</h1>
            <p className="mt-1 text-sm text-white/65">Monthly subscription for more visibility and context.</p>
          </div>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div key={feature.title} className="glass-panel rounded-[2rem] border border-white/10 p-6">
              <Icon className="h-6 w-6 text-accent" />
              <p className="mt-4 font-display text-2xl text-white">{feature.title}</p>
              <p className="mt-2 text-sm text-white/60">{feature.description}</p>
            </div>
          );
        })}
      </div>
      <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-accent">Starter offer</p>
        <p className="mt-3 font-display text-5xl text-white">$12<span className="text-lg text-white/60">/month</span></p>
        <div className="mt-5">
          <PremiumCheckoutButton />
        </div>
      </div>
    </div>
  );
}
