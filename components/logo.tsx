import { HeartHandshake } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-accent via-glow to-electric text-slate-950 shadow-neon">
        <HeartHandshake className="h-5 w-5" />
      </div>
      <div>
        <p className="font-display text-lg tracking-wide text-white">Flirt and Fianls</p>
        <p className="text-xs uppercase tracking-[0.28em] text-white/45">Verified Chemistry</p>
      </div>
    </div>
  );
}
