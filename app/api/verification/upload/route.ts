import { requireUser } from "@/lib/auth";
import { getUploadSignature } from "@/lib/cloudinary";
import { env } from "@/lib/env";
import { handleRouteError, ok } from "@/lib/http";

export async function GET() {
  try {
    const user = await requireUser();
    const folder = `${env.CLOUDINARY_UPLOAD_FOLDER}/${user.id}/verification`;
    const signature = getUploadSignature(folder);
    return ok(signature);
  } catch (error) {
    return handleRouteError(error);
  }
}
