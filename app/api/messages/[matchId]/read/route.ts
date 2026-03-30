import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/http";
import { pusherServer } from "@/lib/pusher";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const user = await requireUser();
    const { matchId } = await params;
    const match = await prisma.match.findUnique({
      where: { id: matchId }
    });

    if (!match || (match.userAId !== user.id && match.userBId !== user.id)) {
      throw new Error("FORBIDDEN");
    }

    await prisma.message.updateMany({
      where: {
        matchId,
        senderId: { not: user.id },
        isRead: false
      },
      data: {
        isRead: true,
        readAt: new Date()
      }
    });

    await pusherServer.trigger(`private-match-${matchId}`, "message:read", {
      matchId,
      readerId: user.id
    });

    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
