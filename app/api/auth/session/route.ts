import { getCurrentSession } from "@/lib/auth";
import { handleRouteError, ok } from "@/lib/http";

export async function GET() {
  try {
    const user = await getCurrentSession();
    return ok({ user });
  } catch (error) {
    return handleRouteError(error);
  }
}
