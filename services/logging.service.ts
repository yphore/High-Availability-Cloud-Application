import { prisma } from "@/lib/prisma";
import { LogType } from "@prisma/client";
import { getInstanceName } from "@/lib/auth";

export async function logRequest(data: {
  route: string;
  method: string;
  responseTime: number;
  statusCode: number;
  userId?: string;
}) {
  return prisma.requestLog.create({
    data: {
      ...data,
      instanceName: getInstanceName(),
    },
  });
}

export async function logAuth(message: string, userId?: string) {
  return prisma.systemLog.create({
    data: {
      type: LogType.AUTH,
      message,
      instanceName: getInstanceName(),
      metadata: userId ? JSON.stringify({ userId }) : null,
    },
  });
}

export async function logError(message: string, metadata?: Record<string, unknown>) {
  return prisma.systemLog.create({
    data: {
      type: LogType.ERROR,
      message,
      instanceName: getInstanceName(),
      metadata: metadata ? JSON.stringify(metadata) : null,
    },
  });
}

export async function logFailover(
  failedInstance: string,
  redirectedTo: string,
  reason: string
) {
  await prisma.failoverLog.create({
    data: { failedInstance, redirectedTo, reason },
  });
  return prisma.systemLog.create({
    data: {
      type: LogType.FAILOVER,
      message: `Failover: ${failedInstance} -> ${redirectedTo}: ${reason}`,
      instanceName: getInstanceName(),
    },
  });
}

export async function logServerStatus(message: string) {
  return prisma.systemLog.create({
    data: {
      type: LogType.SERVER_STATUS,
      message,
      instanceName: getInstanceName(),
    },
  });
}

export async function getLogs(options?: {
  type?: LogType;
  limit?: number;
}) {
  const limit = options?.limit ?? 100;
  return prisma.systemLog.findMany({
    where: options?.type ? { type: options.type } : undefined,
    orderBy: { timestamp: "desc" },
    take: limit,
  });
}
