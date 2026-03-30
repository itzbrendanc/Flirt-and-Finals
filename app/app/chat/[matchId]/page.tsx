import { notFound } from "next/navigation";
import { ChatRoom } from "@/components/chat-room";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function ChatPage({
  params
}: {
  params: Promise<{ matchId: string }>;
}) {
  const user = await getCurrentSession();
  const { matchId } = await params;
  const match = user
    ? await prisma.match.findUnique({
        where: { id: matchId },
        include: {
          messages: {
            include: { sender: true },
            orderBy: { createdAt: "asc" }
          },
          userA: true,
          userB: true
        }
      })
    : null;

  if (!user || !match || (match.userAId !== user.id && match.userBId !== user.id)) {
    notFound();
  }

  const partner = match.userAId === user.id ? match.userB : match.userA;

  return (
    <div className="space-y-6">
      <div className="glass-panel rounded-[2rem] border border-white/10 p-6">
        <h1 className="font-display text-4xl text-white">Chat with {partner.firstName}</h1>
        <p className="mt-2 text-sm text-white/65">Realtime messaging with reactions and read receipts.</p>
      </div>
      <ChatRoom
        matchId={match.id}
        currentUserId={user.id}
        initialMessages={match.messages.map((message) => ({
          ...message,
          createdAt: message.createdAt.toISOString(),
          sender: {
            firstName: message.sender.firstName
          }
        }))}
      />
    </div>
  );
}
