import { clearAuthCookie, getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonSuccess } from "@/lib/api-response";
import { logAuth } from "@/services/logging.service";

export async function POST() {
  try {
    const current = await getCurrentUser();

    if (current?.sessionId) {
      await prisma.session.update({
        where: { id: current.sessionId },
        data: { logoutTime: new Date() },
      });
    }

    if (current?.email) {
      await logAuth(`User logged out: ${current.email}`, current.userId);
    }

    await clearAuthCookie();
    return jsonSuccess({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    await clearAuthCookie();
    return jsonSuccess({ message: "Logged out" });
  }
}
