import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireUser();
    const matches = await prisma.match.findMany({
      where: {
        OR: [{ userAId: user.id }, { userBId: user.id }]
      },
      include: {
        userA: { include: { photos: { orderBy: { sortOrder: "asc" } } } },
        userB: { include: { photos: { orderBy: { sortOrder: "asc" } } } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1
        }
      },
      orderBy: { lastMessageAt: "desc" }
    });

    const hydrated = matches.map((match) => ({
      ...match,
      partner: match.userAId === user.id ? match.userB : match.userA
    }));

    return ok({ matches: hydrated });
  } catch (error) {
    return handleRouteError(error);
  }
}
