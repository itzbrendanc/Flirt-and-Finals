import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, forbidden } from "@/lib/http";
import { pusherServer } from "@/lib/pusher";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const formData = await request.formData();
    const socketId = String(formData.get("socket_id") || "");
    const channelName = String(formData.get("channel_name") || "");

    if (!socketId || !channelName) {
      return Response.json({ error: "Missing socket or channel" }, { status: 400 });
    }

    if (channelName === `private-user-${user.id}`) {
      return Response.json(pusherServer.authorizeChannel(socketId, channelName));
    }

    if (channelName.startsWith("private-match-")) {
      const matchId = channelName.replace("private-match-", "");
      const match = await prisma.match.findUnique({ where: { id: matchId } });
      if (!match || (match.userAId !== user.id && match.userBId !== user.id)) {
        return forbidden();
      }

      return Response.json(pusherServer.authorizeChannel(socketId, channelName));
    }

    return forbidden();
  } catch (error) {
    return handleRouteError(error);
  }
}
