import { prisma } from "@/lib/prisma";
import { jsonSuccess } from "@/lib/api-response";

export async function GET() {
  const failovers = await prisma.failoverLog.findMany({
    orderBy: { timestamp: "desc" },
    take: 50,
  });

  const healthLogs = await prisma.healthLog.findMany({
    orderBy: { checkedAt: "desc" },
    take: 30,
  });

  return jsonSuccess({ failovers, healthLogs });
}
