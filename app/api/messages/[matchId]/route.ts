import { NotificationType } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok, badRequest } from "@/lib/http";
import { pusherServer } from "@/lib/pusher";
import { messageSchema, reactionSchema } from "@/lib/validators";

async function getAuthorizedMatch(matchId: string, userId: string) {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    include: {
      userA: true,
      userB: true
    }
  });

  if (!match || (match.userAId !== userId && match.userBId !== userId)) {
    throw new Error("FORBIDDEN");
  }

  return match;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const user = await requireUser();
    const { matchId } = await params;
    await getAuthorizedMatch(matchId, user.id);

    const messages = await prisma.message.findMany({
      where: { matchId },
      include: {
        sender: {
          include: { photos: { orderBy: { sortOrder: "asc" } } }
        }
      },
      orderBy: { createdAt: "asc" }
    });

    return ok({ messages });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const user = await requireUser();
    const { matchId } = await params;
    const match = await getAuthorizedMatch(matchId, user.id);
    const body = messageSchema.parse(await request.json());

    const message = await prisma.message.create({
      data: {
        matchId,
        senderId: user.id,
        content: body.content
      },
      include: {
        sender: {
          include: { photos: { orderBy: { sortOrder: "asc" } } }
        }
      }
    });

    await prisma.match.update({
      where: { id: matchId },
      data: { lastMessageAt: new Date() }
    });

    const recipientId = match.userAId === user.id ? match.userBId : match.userAId;

    await prisma.notification.create({
      data: {
        userId: recipientId,
        type: NotificationType.MESSAGE,
        title: "New message",
        body: `${user.firstName}: ${body.content.slice(0, 80)}`,
        data: { matchId }
      }
    });

    await Promise.all([
      pusherServer.trigger(`private-match-${matchId}`, "message:new", message),
      pusherServer.trigger(`private-user-${recipientId}`, "message:new", { matchId })
    ]);

    return ok({ message });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ matchId: string }> }
) {
  try {
    const user = await requireUser();
    const { matchId } = await params;
    await getAuthorizedMatch(matchId, user.id);
    const body = reactionSchema.parse(await request.json());

    const message = await prisma.message.findUnique({
      where: { id: body.messageId }
    });

    if (!message || message.matchId !== matchId) {
      return badRequest("Message not found.");
    }

    const updated = await prisma.message.update({
      where: { id: body.messageId },
      data: { reaction: body.reaction }
    });

    await pusherServer.trigger(`private-match-${matchId}`, "message:reaction", updated);

    return ok({ message: updated });
  } catch (error) {
    return handleRouteError(error);
  }
}
