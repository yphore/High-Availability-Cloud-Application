import os from "node-os-utils";
import { prisma } from "@/lib/prisma";
import { getInstanceName } from "@/lib/auth";
import { InstanceStatus } from "@prisma/client";

const startTime = Date.now();

export async function collectSystemMetrics() {
  const cpu = os.cpu;
  const mem = os.mem;

  const [cpuUsage, memInfo] = await Promise.all([
    cpu.usage().catch(() => 0),
    mem.info().catch(() => ({
      totalMemMb: 0,
      usedMemMb: 0,
      freeMemMb: 0,
    })),
  ]);

  const memoryUsage =
    memInfo.totalMemMb > 0
      ? (memInfo.usedMemMb / memInfo.totalMemMb) * 100
      : 0;

  const uptime = Math.floor((Date.now() - startTime) / 1000);
  const instanceName = getInstanceName();
  const port = parseInt(process.env.PORT || "3000", 10);

  await prisma.serverInstance.upsert({
    where: { name: instanceName },
    update: {
      cpuUsage,
      memoryUsage,
      uptime,
      status: InstanceStatus.HEALTHY,
      lastHeartbeat: new Date(),
      port,
    },
    create: {
      name: instanceName,
      port,
      cpuUsage,
      memoryUsage,
      uptime,
      status: InstanceStatus.HEALTHY,
      lastHeartbeat: new Date(),
    },
  });

  await prisma.healthLog.create({
    data: {
      instanceName,
      status: InstanceStatus.HEALTHY,
    },
  });

  return { cpuUsage, memoryUsage, uptime, instanceName };
}

export async function getAggregatedMetrics() {
  const instances = await prisma.serverInstance.findMany();
  const requestCount = await prisma.requestLog.count();
  const activeSessions = await prisma.session.count({
    where: { logoutTime: null },
  });

  const avgResponse = await prisma.requestLog.aggregate({
    _avg: { responseTime: true },
  });

  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentRequests = await prisma.requestLog.count({
    where: { timestamp: { gte: last24h } },
  });

  const healthyCount = instances.filter(
    (i) => i.status === InstanceStatus.HEALTHY
  ).length;

  return {
    instances,
    totalRequests: requestCount,
    recentRequests24h: recentRequests,
    avgResponseTime: Math.round(avgResponse._avg.responseTime ?? 0),
    activeUsers: activeSessions,
    activeInstances: healthyCount,
    totalInstances: instances.length,
    failedInstances: instances.filter(
      (i) =>
        i.status === InstanceStatus.UNHEALTHY ||
        i.status === InstanceStatus.OFFLINE
    ),
  };
}
