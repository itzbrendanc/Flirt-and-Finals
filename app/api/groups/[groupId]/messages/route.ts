import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok, badRequest } from "@/lib/http";

async function requireMembership(groupId: string, userId: string) {
  const membership = await prisma.groupMembership.findUnique({
    where: {
      groupId_userId: {
        groupId,
        userId
      }
    }
  });

  if (!membership) {
    throw new Error("FORBIDDEN");
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const user = await requireUser();
    const { groupId } = await params;
    await requireMembership(groupId, user.id);

    const messages = await prisma.groupMessage.findMany({
      where: { groupId },
      include: { sender: { include: { photos: true } } },
      orderBy: { createdAt: "asc" }
    });

    return ok({ messages });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ groupId: string }> }
) {
  try {
    const user = await requireUser();
    const { groupId } = await params;
    await requireMembership(groupId, user.id);
    const body = (await request.json()) as { content?: string };

    if (!body.content?.trim()) {
      return badRequest("Message content is required.");
    }

    const message = await prisma.groupMessage.create({
      data: {
        groupId,
        senderId: user.id,
        content: body.content.trim()
      }
    });

    return ok({ message });
  } catch (error) {
    return handleRouteError(error);
  }
}
