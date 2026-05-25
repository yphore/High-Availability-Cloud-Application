import { prisma } from "@/lib/prisma";
import { getAggregatedMetrics } from "@/services/metrics.service";
import { jsonSuccess } from "@/lib/api-response";
import { InstanceStatus } from "@prisma/client";

export async function GET() {
  const metrics = await getAggregatedMetrics();

  const [userCount, sessionCount, errorLogs, authLogs] = await Promise.all([
    prisma.user.count(),
    prisma.session.count({ where: { logoutTime: null } }),
    prisma.systemLog.count({ where: { type: "ERROR" } }),
    prisma.systemLog.count({ where: { type: "AUTH" } }),
  ]);

  const instancesByStatus = await prisma.serverInstance.groupBy({
    by: ["status"],
    _count: true,
  });

  return jsonSuccess({
    overview: {
      totalUsers: userCount,
      activeSessions: sessionCount,
      totalRequests: metrics.totalRequests,
      avgResponseTime: metrics.avgResponseTime,
      errorLogs,
      authLogs,
    },
    instances: {
      active: metrics.activeInstances,
      total: metrics.totalInstances,
      failed: metrics.failedInstances,
      byStatus: instancesByStatus,
    },
    healthyInstances: metrics.instances.filter(
      (i) => i.status === InstanceStatus.HEALTHY
    ).length,
    charts: metrics,
  });
}
