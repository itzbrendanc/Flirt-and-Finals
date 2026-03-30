import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/http";
import { pusherServer } from "@/lib/pusher";

export async function POST(
  request: Request,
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

    const body = (await request.json()) as { isTyping: boolean };

    await pusherServer.trigger(`private-match-${matchId}`, "message:typing", {
      userId: user.id,
      isTyping: body.isTyping
    });

    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
