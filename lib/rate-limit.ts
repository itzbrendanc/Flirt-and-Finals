import { prisma } from "@/lib/db";
import { env } from "@/lib/env";

export async function enforceRateLimit({
  key,
  route,
  userId
}: {
  key: string;
  route: string;
  userId?: string;
}) {
  const windowStart = new Date(Date.now() - env.RATE_LIMIT_WINDOW_MS);

  const count = await prisma.rateLimitEvent.count({
    where: {
      key,
      route,
      createdAt: {
        gte: windowStart
      }
    }
  });

  if (count >= env.RATE_LIMIT_MAX_REQUESTS) {
    throw new Error("RATE_LIMITED");
  }

  await prisma.rateLimitEvent.create({
    data: {
      key,
      route,
      userId
    }
  });
}
