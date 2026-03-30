import { VerificationStatus } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/http";
import { verificationSubmissionSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = verificationSubmissionSchema.parse(await request.json());

    const verification = await prisma.verificationDocument.create({
      data: {
        userId: user.id,
        documentType: body.documentType,
        documentUrl: body.documentFront,
        documentFront: body.documentFront,
        documentBack: body.documentBack,
        notes: body.notes,
        status: VerificationStatus.PENDING
      }
    });

    await prisma.user.update({
      where: { id: user.id },
      data: {
        verificationStatus: VerificationStatus.PENDING
      }
    });

    return ok({ verification });
  } catch (error) {
    return handleRouteError(error);
  }
}
