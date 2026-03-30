import { requireUser } from "@/lib/auth";
import { getDiscoverFeed, getMutualConnections } from "@/lib/data";
import { handleRouteError, ok } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireUser();
    const feed = await getDiscoverFeed(user.id);
    const withMutuals = await Promise.all(
      feed.map(async (profile) => ({
        ...profile,
        mutualConnections: await getMutualConnections(user.id, profile.id)
      }))
    );

    return ok({ profiles: withMutuals });
  } catch (error) {
    return handleRouteError(error);
  }
}
