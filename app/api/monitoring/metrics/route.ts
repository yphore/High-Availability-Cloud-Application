import { getAggregatedMetrics } from "@/services/metrics.service";
import { prisma } from "@/lib/prisma";
import { jsonSuccess } from "@/lib/api-response";

export async function GET() {
  const metrics = await getAggregatedMetrics();

  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const hourlyRequests = await prisma.$queryRaw<
    { hour: string; count: bigint; avg_time: number }[]
  >`
    SELECT 
      to_char(date_trunc('hour', timestamp), 'HH24:00') as hour,
      COUNT(*)::bigint as count,
      AVG("responseTime")::float as avg_time
    FROM "RequestLog"
    WHERE timestamp >= ${last24h}
    GROUP BY date_trunc('hour', timestamp)
    ORDER BY date_trunc('hour', timestamp)
  `;

  const distributionByInstance = await prisma.requestLog.groupBy({
    by: ["instanceName"],
    _count: true,
    _avg: { responseTime: true },
  });

  return jsonSuccess({
    ...metrics,
    charts: {
      hourlyRequests: hourlyRequests.map((r) => ({
        hour: r.hour,
        count: Number(r.count),
        avgTime: Math.round(r.avg_time ?? 0),
      })),
      distributionByInstance: distributionByInstance.map((d) => ({
        instance: d.instanceName,
        count: d._count,
        avgResponseTime: Math.round(d._avg.responseTime ?? 0),
      })),
    },
  });
}
