import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { handleRouteError, ok } from "@/lib/http";
import { profileUpdateSchema } from "@/lib/validators";

export async function GET() {
  try {
    const user = await requireUser();
    return ok({ user });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const currentUser = await requireUser();
    const body = profileUpdateSchema.parse(await request.json());

    const user = await prisma.user.update({
      where: { id: currentUser.id },
      data: {
        headline: body.headline,
        bio: body.bio,
        interests: body.interests,
        location: body.location || null,
        major: body.major || null,
        photos: {
          deleteMany: {},
          create: body.photos.map((photo, index) => ({
            url: photo.url,
            publicId: photo.publicId,
            isPrimary: photo.isPrimary ?? index === 0,
            sortOrder: index
          }))
        }
      },
      include: {
        photos: { orderBy: { sortOrder: "asc" } }
      }
    });

    return ok({ user });
  } catch (error) {
    return handleRouteError(error);
  }
}
