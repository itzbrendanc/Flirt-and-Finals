import Image from "next/image";
import { ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type ProfileCardProps = {
  profile: {
    id: string;
    firstName: string;
    age: number;
    college: string;
    year: string;
    headline: string;
    bio: string;
    interests: string[];
    photos: { id: string; url: string; isPrimary: boolean }[];
    verificationStatus: string;
    mutualConnections?: { id: string; firstName: string }[];
  };
};

export function ProfileCard({ profile }: ProfileCardProps) {
  const primaryPhoto = profile.photos[0]?.url || "https://placehold.co/800x1000";

  return (
    <article className="glass-panel overflow-hidden rounded-[2rem] border border-white/10 shadow-neon">
      <div className="relative h-[460px]">
        <Image src={primaryPhoto} alt={profile.firstName} fill className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/10 to-transparent" />
        <div className="absolute left-5 right-5 top-5 flex justify-between">
          <Badge className="border-electric/30 bg-electric/20 text-electric">
            {profile.college}
          </Badge>
          {profile.verificationStatus === "APPROVED" ? (
            <Badge className="border-success/30 bg-success/20 text-success">
              <ShieldCheck className="mr-1 h-3 w-3" />
              Verified
            </Badge>
          ) : null}
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl text-white">
                {profile.firstName}, {profile.age}
              </h2>
              <p className="mt-1 text-sm text-white/70">{profile.year}</p>
            </div>
            <Badge className="border-accent/40 bg-accent/15 text-accent">
              <Sparkles className="mr-1 h-3 w-3" />
              {profile.mutualConnections?.length || 0} mutuals
            </Badge>
          </div>
          <p className="mt-3 max-w-lg text-sm text-white/80">{profile.headline}</p>
        </div>
      </div>
      <div className="space-y-5 p-6">
        <p className="text-sm leading-6 text-white/70">{profile.bio}</p>
        <div className="flex flex-wrap gap-2">
          {profile.interests.map((interest) => (
            <Badge key={interest}>{interest}</Badge>
          ))}
        </div>
      </div>
    </article>
  );
}
