import { requireAdmin, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/http";
import { abuseSchema } from "@/lib/validators";

export async function GET() {
  try {
    await requireAdmin();
    const [reports, pendingVerifications, userCount] = await Promise.all([
      prisma.abuseReport.findMany({
        include: {
          reporter: true,
          reportedUser: true
        },
        orderBy: { createdAt: "desc" }
      }),
      prisma.verificationDocument.findMany({
        where: { status: "PENDING" },
        include: { user: true },
        orderBy: { submittedAt: "asc" }
      }),
      prisma.user.count()
    ]);

    return ok({
      reports,
      pendingVerifications,
      metrics: { userCount }
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = abuseSchema.parse(await request.json());

    const report = await prisma.abuseReport.create({
      data: {
        reporterId: user.id,
        reportedUserId: body.reportedUserId,
        reason: body.reason,
        details: body.details
      }
    });

    return ok({ report });
  } catch (error) {
    return handleRouteError(error);
  }
}
