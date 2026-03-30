import { ShieldCheck } from "lucide-react";
import { SwipeDeck } from "@/components/swipe-deck";
import { Badge } from "@/components/ui/badge";
import { getCurrentSession } from "@/lib/auth";
import { getDiscoverFeed } from "@/lib/data";

export default async function DiscoverPage() {
  const user = await getCurrentSession();
  const profiles = user ? await getDiscoverFeed(user.id) : [];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl text-white">Discover</h1>
            <p className="mt-2 text-sm text-white/65">
              Swipe only opens for approved, verified members to keep the space safer and more real.
            </p>
          </div>
          <Badge className="border-success/30 bg-success/15 text-success">
            <ShieldCheck className="mr-1 h-3 w-3" />
            {user?.verificationStatus === "APPROVED" ? "Verification complete" : "Verification required"}
          </Badge>
        </div>
      </div>
      <SwipeDeck initialProfiles={profiles} />
    </div>
  );
}
