import { Prisma } from "@prisma/client";
import { signSession, hashPassword, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, ok } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { signUpSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = signUpSchema.parse(await request.json());
    const { password, ...profileData } = body;
    await enforceRateLimit({
      key: body.email,
      route: "register"
    });

    const user = await prisma.user.create({
      data: {
        ...profileData,
        passwordHash: await hashPassword(password),
        major: profileData.major || null,
        location: profileData.location || null,
        isOnboarded: true
      }
    });

    const token = await signSession({
      sub: user.id,
      email: user.email,
      role: user.role
    });
    await setSessionCookie(token);

    return ok({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        verificationStatus: user.verificationStatus
      }
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return Response.json(
        { error: "An account with that email already exists." },
        { status: 409 }
      );
    }

    return handleRouteError(error);
  }
}
