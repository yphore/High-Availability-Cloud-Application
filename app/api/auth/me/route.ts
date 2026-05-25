import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { jsonSuccess, jsonUnauthorized } from "@/lib/api-response";

export async function GET() {
  const current = await getCurrentUser();
  if (!current) {
    return jsonUnauthorized();
  }

  const user = await prisma.user.findUnique({
    where: { id: current.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      sessions: {
        where: { logoutTime: null },
        orderBy: { loginTime: "desc" },
        take: 1,
        select: {
          id: true,
          loginTime: true,
        },
      },
    },
  });

  if (!user) {
    return jsonUnauthorized("User not found");
  }

  const requestStats = await prisma.requestLog.aggregate({
    where: { userId: user.id },
    _count: true,
    _avg: { responseTime: true },
  });

  return jsonSuccess({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    },
    activeSession: user.sessions[0] ?? null,
    stats: {
      totalRequests: requestStats._count,
      avgResponseTime: Math.round(requestStats._avg.responseTime ?? 0),
    },
  });
}
