import { NotificationType, VerificationStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/http";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ verificationId: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { verificationId } = await params;
    const body = (await request.json()) as {
      status: "APPROVED" | "REJECTED";
      notes?: string;
    };

    const verification = await prisma.verificationDocument.update({
      where: { id: verificationId },
      data: {
        status: body.status,
        notes: body.notes,
        reviewerId: admin.id,
        reviewedAt: new Date()
      }
    });

    await prisma.user.update({
      where: { id: verification.userId },
      data: {
        verificationStatus: body.status as VerificationStatus,
        verificationBadgeAt:
          body.status === "APPROVED" ? new Date() : null
      }
    });

    await prisma.notification.create({
      data: {
        userId: verification.userId,
        type: NotificationType.VERIFICATION,
        title:
          body.status === "APPROVED"
            ? "Verification approved"
            : "Verification needs another look",
        body:
          body.status === "APPROVED"
            ? "Your verified badge is live."
            : "Please upload clearer or updated ID documents.",
        data: { verificationId }
      }
    });

    return ok({ verification });
  } catch (error) {
    return handleRouteError(error);
  }
}
