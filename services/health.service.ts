import { prisma } from "@/lib/prisma";
import { getInstanceName, getInstancePort } from "@/lib/auth";
import { InstanceStatus } from "@prisma/client";
import { collectSystemMetrics } from "./metrics.service";

export async function getHealthStatus() {
  const instanceName = getInstanceName();
  const port = getInstancePort();

  let metrics = { cpuUsage: 0, memoryUsage: 0, uptime: 0 };
  try {
    metrics = await collectSystemMetrics();
  } catch {
    // Metrics collection failed but instance may still respond
  }

  const instance = await prisma.serverInstance.findUnique({
    where: { name: instanceName },
  });

  return {
    status: "healthy",
    instance: instanceName,
    port,
    timestamp: new Date().toISOString(),
    metrics: {
      cpu: metrics.cpuUsage,
      memory: metrics.memoryUsage,
      uptime: metrics.uptime,
    },
    database: instance ? "connected" : "initializing",
    instanceStatus: instance?.status ?? InstanceStatus.HEALTHY,
  };
}

export async function markInstanceOffline(name: string) {
  return prisma.serverInstance.update({
    where: { name },
    data: {
      status: InstanceStatus.OFFLINE,
      lastHeartbeat: new Date(),
    },
  });
}

export async function checkPeerInstances() {
  const instances = await prisma.serverInstance.findMany();
  const staleThreshold = Date.now() - 30000; // 30 seconds

  for (const inst of instances) {
    if (new Date(inst.lastHeartbeat).getTime() < staleThreshold) {
      if (inst.status === InstanceStatus.HEALTHY) {
        await prisma.serverInstance.update({
          where: { id: inst.id },
          data: { status: InstanceStatus.UNHEALTHY },
        });
        await prisma.healthLog.create({
          data: {
            instanceName: inst.name,
            status: InstanceStatus.UNHEALTHY,
          },
        });
      }
    }
  }
}
