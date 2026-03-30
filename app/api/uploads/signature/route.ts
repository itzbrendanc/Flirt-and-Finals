import { requireUser } from "@/lib/auth";
import { getUploadSignature } from "@/lib/cloudinary";
import { env } from "@/lib/env";
import { handleRouteError, badRequest, ok } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(request.url);
    const kind = searchParams.get("kind");

    if (kind !== "profile" && kind !== "verification") {
      return badRequest("Upload kind must be profile or verification.");
    }

    const folder =
      kind === "profile"
        ? `${env.CLOUDINARY_UPLOAD_FOLDER}/${user.id}/profile`
        : `${env.CLOUDINARY_UPLOAD_FOLDER}/${user.id}/verification`;

    return ok(getUploadSignature(folder));
  } catch (error) {
    return handleRouteError(error);
  }
}
