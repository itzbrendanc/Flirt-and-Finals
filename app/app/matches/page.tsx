import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db";
import { getCurrentSession } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";

export default async function MatchesPage() {
  const user = await getCurrentSession();
  const matches = user
    ? await prisma.match.findMany({
        where: {
          OR: [{ userAId: user.id }, { userBId: user.id }]
        },
        include: {
          userA: { include: { photos: true } },
          userB: { include: { photos: true } },
          messages: { orderBy: { createdAt: "desc" }, take: 1 }
        },
        orderBy: { lastMessageAt: "desc" }
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <h1 className="font-display text-4xl text-white">Matches</h1>
        <p className="mt-2 text-sm text-white/65">Your mutual sparks, ready for conversation.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {matches.map((match) => {
          const partner = match.userAId === user?.id ? match.userB : match.userA;
          const preview = match.messages[0]?.content || "Say hi and break the ice.";
          return (
            <Link
              key={match.id}
              href={`/app/chat/${match.id}`}
              className="glass-panel overflow-hidden rounded-[2rem] border border-white/10 transition hover:-translate-y-1"
            >
              <div className="relative h-64">
                <Image
                  src={partner.photos[0]?.url || "https://placehold.co/600x800"}
                  alt={partner.firstName}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent" />
                <div className="absolute bottom-0 p-5">
                  <h2 className="font-display text-3xl text-white">{partner.firstName}</h2>
                  <Badge className="mt-2 border-accent/30 bg-accent/15 text-accent">
                    {partner.college}
                  </Badge>
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm text-white/65">{preview}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
