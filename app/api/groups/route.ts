import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/http";
import { groupSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireUser();
    const groups = await prisma.socialGroup.findMany({
      where: {
        OR: [
          { ownerId: user.id },
          { college: user.college },
          {
            memberships: {
              some: { userId: user.id }
            }
          }
        ]
      },
      include: {
        memberships: {
          include: {
            user: {
              include: { photos: true }
            }
          }
        },
        _count: {
          select: { memberships: true }
        }
      }
    });

    return ok({ groups });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = groupSchema.parse(await request.json());

    const group = await prisma.socialGroup.create({
      data: {
        ownerId: user.id,
        name: body.name,
        description: body.description,
        visibility: body.visibility,
        tags: body.tags,
        college: body.visibility === "PRIVATE" ? null : user.college,
        memberships: {
          create: [{ userId: user.id }]
        }
      },
      include: {
        memberships: true
      }
    });

    return ok({ group });
  } catch (error) {
    return handleRouteError(error);
  }
}
