import Image from "next/image";
import { getCurrentSession } from "@/lib/auth";
import { getFriendsForUser } from "@/lib/data";
import { FriendRequests } from "@/components/friend-requests";
import { prisma } from "@/lib/db";

export default async function FriendsPage() {
  const user = await getCurrentSession();
  const [friends, requests] = user
    ? await Promise.all([
        getFriendsForUser(user.id),
        prisma.friendConnection.findMany({
          where: {
            recipientId: user.id,
            status: "PENDING"
          },
          include: {
            requester: { include: { photos: true } }
          }
        })
      ])
    : [[], []];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="space-y-4">
        <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
          <h1 className="font-display text-4xl text-white">Friends</h1>
          <p className="mt-2 text-sm text-white/65">Build a broader social graph beyond romance.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {friends.map((friend) => (
            <div key={friend.id} className="glass-panel rounded-[2rem] border border-white/10 p-4">
              <div className="flex items-center gap-4">
                <div className="relative h-20 w-20 overflow-hidden rounded-2xl">
                  <Image
                    src={friend.photos[0]?.url || "https://placehold.co/200x200"}
                    alt={friend.firstName}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="font-display text-2xl text-white">{friend.firstName}</p>
                  <p className="text-sm text-white/60">{friend.college}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <aside className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <h2 className="font-display text-3xl text-white">Requests</h2>
        <FriendRequests requests={requests} />
      </aside>
    </div>
  );
}
