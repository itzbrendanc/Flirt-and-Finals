import { signSession, setSessionCookie, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { handleRouteError, unauthorized, ok } from "@/lib/http";
import { enforceRateLimit } from "@/lib/rate-limit";
import { signInSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = signInSchema.parse(await request.json());
    await enforceRateLimit({
      key: body.email,
      route: "login"
    });

    const user = await prisma.user.findUnique({
      where: { email: body.email }
    });

    if (!user || !(await verifyPassword(user.passwordHash, body.password))) {
      return unauthorized("Incorrect email or password");
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() }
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
    return handleRouteError(error);
  }
}
