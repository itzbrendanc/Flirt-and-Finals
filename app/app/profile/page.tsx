import Image from "next/image";
import { ShieldCheck } from "lucide-react";
import { ProfileEditor } from "@/components/profile-editor";
import { VerificationUploader } from "@/components/verification-uploader";
import { getCurrentSession } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";

export default async function ProfilePage() {
  const user = await getCurrentSession();
  if (!user) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <aside className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <div className="relative h-96 overflow-hidden rounded-[1.75rem]">
          <Image
            src={user.photos[0]?.url || "https://placehold.co/800x1000"}
            alt={user.firstName}
            fill
            className="object-cover"
          />
        </div>
        <div className="mt-5 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl text-white">
              {user.firstName} {user.lastName}
            </h1>
            <p className="mt-1 text-sm text-white/60">
              {user.college} • {user.year}
            </p>
          </div>
          <Badge className="border-success/30 bg-success/15 text-success">
            <ShieldCheck className="mr-1 h-3 w-3" />
            {user.verificationStatus}
          </Badge>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {user.interests.map((interest) => (
            <Badge key={interest}>{interest}</Badge>
          ))}
        </div>
      </aside>

      <section className="space-y-6">
        <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
          <h2 className="font-display text-3xl text-white">Edit profile</h2>
          <p className="mt-2 text-sm text-white/60">Update your photos, bio, and interests.</p>
          <div className="mt-5">
            <ProfileEditor user={user} />
          </div>
        </div>
        <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
          <h2 className="font-display text-3xl text-white">ID verification</h2>
          <p className="mt-2 text-sm text-white/60">
            Upload a student ID or government ID. Admin review unlocks swiping and the verified badge.
          </p>
          <VerificationUploader status={user.verificationStatus} />
        </div>
      </section>
    </div>
  );
}
