import { NotificationType, SwipeDecision, VerificationStatus } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { getMutualConnections, hasMutualInterest } from "@/lib/data";
import { prisma } from "@/lib/db";
import { handleRouteError, ok, badRequest } from "@/lib/http";
import { pusherServer } from "@/lib/pusher";
import { makeMatchPair } from "@/lib/utils";
import { swipeSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    if (user.verificationStatus !== VerificationStatus.APPROVED) {
      return badRequest("Complete ID verification before swiping.");
    }

    const body = swipeSchema.parse(await request.json());
    if (body.targetUserId === user.id) {
      return badRequest("You cannot swipe on your own profile.");
    }

    const target = await prisma.user.findUnique({
      where: { id: body.targetUserId }
    });

    if (!target || target.verificationStatus !== VerificationStatus.APPROVED) {
      return badRequest("That profile is unavailable.");
    }

    await prisma.swipe.upsert({
      where: {
        swiperId_targetId: {
          swiperId: user.id,
          targetId: body.targetUserId
        }
      },
      create: {
        swiperId: user.id,
        targetId: body.targetUserId,
        decision: body.decision
      },
      update: {
        decision: body.decision
      }
    });

    if (body.decision !== SwipeDecision.INTERESTED) {
      return ok({ matched: false });
    }

    const matched = await hasMutualInterest(user.id, body.targetUserId);
    if (!matched) {
      return ok({ matched: false });
    }

    const [userAId, userBId] = makeMatchPair(user.id, body.targetUserId);
    const match = await prisma.match.upsert({
      where: { userAId_userBId: { userAId, userBId } },
      update: {},
      create: {
        userAId,
        userBId
      }
    });

    const [mutualConnections, targetMutualConnections] = await Promise.all([
      getMutualConnections(user.id, target.id),
      getMutualConnections(target.id, user.id)
    ]);

    await prisma.notification.createMany({
      data: [
        {
          userId: user.id,
          type: NotificationType.MATCH,
          title: "It’s a match",
          body: `You and ${target.firstName} can start chatting now.`,
          data: { matchId: match.id, profileId: target.id, mutualConnections }
        },
        {
          userId: target.id,
          type: NotificationType.MATCH,
          title: "It’s a match",
          body: `You and ${user.firstName} can start chatting now.`,
          data: { matchId: match.id, profileId: user.id, mutualConnections: targetMutualConnections }
        }
      ]
    });

    await Promise.all([
      pusherServer.trigger(`private-user-${user.id}`, "match:new", { matchId: match.id }),
      pusherServer.trigger(`private-user-${target.id}`, "match:new", { matchId: match.id })
    ]);

    return ok({ matched: true, matchId: match.id });
  } catch (error) {
    return handleRouteError(error);
  }
}
