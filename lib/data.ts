import { FriendStatus, SwipeDecision, VerificationStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function getDiscoverFeed(userId: string) {
  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      college: true,
      sexualPreference: true,
      gender: true,
      verificationStatus: true,
      swipesSent: {
        select: { targetId: true }
      },
      matchesAsA: { select: { userBId: true } },
      matchesAsB: { select: { userAId: true } }
    }
  });

  if (!currentUser) return [];

  const excludedIds = new Set([
    currentUser.id,
    ...currentUser.swipesSent.map((swipe) => swipe.targetId),
    ...currentUser.matchesAsA.map((match) => match.userBId),
    ...currentUser.matchesAsB.map((match) => match.userAId)
  ]);

  return prisma.user.findMany({
    where: {
      id: { notIn: Array.from(excludedIds) },
      verificationStatus: VerificationStatus.APPROVED,
      college: currentUser.college
    },
    include: {
      photos: { orderBy: { sortOrder: "asc" } }
    },
    take: 20,
    orderBy: [{ premiumPlan: "desc" }, { lastActiveAt: "desc" }]
  });
}

export async function getFriendsForUser(userId: string) {
  const connections = await prisma.friendConnection.findMany({
    where: {
      OR: [{ requesterId: userId }, { recipientId: userId }],
      status: FriendStatus.ACCEPTED
    },
    include: {
      requester: { include: { photos: true } },
      recipient: { include: { photos: true } }
    }
  });

  return connections.map((connection) =>
    connection.requesterId === userId ? connection.recipient : connection.requester
  );
}

export async function getMutualConnections(userId: string, targetUserId: string) {
  const [userFriends, targetFriends] = await Promise.all([
    getFriendsForUser(userId),
    getFriendsForUser(targetUserId)
  ]);

  const targetIds = new Set(targetFriends.map((friend) => friend.id));
  return userFriends.filter((friend) => targetIds.has(friend.id));
}

export async function hasMutualInterest(swiperId: string, targetId: string) {
  const reverseSwipe = await prisma.swipe.findUnique({
    where: {
      swiperId_targetId: {
        swiperId: targetId,
        targetId: swiperId
      }
    }
  });

  return reverseSwipe?.decision === SwipeDecision.INTERESTED;
}
