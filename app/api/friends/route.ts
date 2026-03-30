import { FriendStatus, NotificationType } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { getFriendsForUser } from "@/lib/data";
import { prisma } from "@/lib/db";
import { handleRouteError, ok, badRequest } from "@/lib/http";
import { friendRequestSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireUser();
    const [friends, requests] = await Promise.all([
      getFriendsForUser(user.id),
      prisma.friendConnection.findMany({
        where: {
          recipientId: user.id,
          status: FriendStatus.PENDING
        },
        include: {
          requester: { include: { photos: true } }
        }
      })
    ]);

    return ok({ friends, requests });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = friendRequestSchema.parse(await request.json());

    if (body.targetUserId === user.id) {
      return badRequest("You cannot friend yourself.");
    }

    const connection = await prisma.friendConnection.upsert({
      where: {
        requesterId_recipientId: {
          requesterId: user.id,
          recipientId: body.targetUserId
        }
      },
      create: {
        requesterId: user.id,
        recipientId: body.targetUserId
      },
      update: {}
    });

    await prisma.notification.create({
      data: {
        userId: body.targetUserId,
        type: NotificationType.FRIEND_REQUEST,
        title: "New friend request",
        body: `${user.firstName} wants to connect.`,
        data: { connectionId: connection.id }
      }
    });

    return ok({ connection });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireUser();
    const body = (await request.json()) as {
      connectionId: string;
      action: "accept" | "block";
    };

    const connection = await prisma.friendConnection.findUnique({
      where: { id: body.connectionId }
    });

    if (!connection || connection.recipientId !== user.id) {
      throw new Error("FORBIDDEN");
    }

    const updated = await prisma.friendConnection.update({
      where: { id: body.connectionId },
      data: {
        status: body.action === "accept" ? FriendStatus.ACCEPTED : FriendStatus.BLOCKED
      }
    });

    return ok({ connection: updated });
  } catch (error) {
    return handleRouteError(error);
  }
}
