import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAggregatedMetrics } from "@/services/metrics.service";
import { Navbar } from "@/components/layout/navbar";
import { StatCard } from "@/components/dashboard/stat-card";
import { InstanceStatusGrid } from "@/components/dashboard/instance-status";
import { MetricsCharts } from "@/components/dashboard/metrics-charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminDashboardClient } from "@/components/dashboard/admin-dashboard-client";
import {
  Server,
  Users,
  Activity,
  AlertTriangle,
  Clock,
  Cpu,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");
  if (current.role !== "ADMIN") redirect("/dashboard");

  const metrics = await getAggregatedMetrics();
  const failovers = await prisma.failoverLog.findMany({
    orderBy: { timestamp: "desc" },
    take: 10,
  });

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

  const avgCpu =
    metrics.instances.reduce((s, i) => s + i.cpuUsage, 0) /
    (metrics.instances.length || 1);
  const avgMem =
    metrics.instances.reduce((s, i) => s + i.memoryUsage, 0) /
    (metrics.instances.length || 1);

  return (
    <div className="min-h-screen">
      <Navbar user={{ name: "Admin", role: "ADMIN" }} />
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Admin Monitoring Dashboard</h1>
            <p className="mt-2 text-muted-foreground">
              High availability metrics, instances, and failover events
            </p>
          </div>
          <AdminDashboardClient />
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Active Instances"
            value={`${metrics.activeInstances}/${metrics.totalInstances}`}
            icon={Server}
          />
          <StatCard
            title="Total Requests"
            value={metrics.totalRequests}
            icon={Activity}
          />
          <StatCard
            title="Avg Response Time"
            value={`${metrics.avgResponseTime}ms`}
            icon={Clock}
          />
          <StatCard
            title="Active Users"
            value={metrics.activeUsers}
            icon={Users}
          />
          <StatCard
            title="Avg CPU"
            value={`${avgCpu.toFixed(1)}%`}
            icon={Cpu}
          />
          <StatCard
            title="Avg Memory"
            value={`${avgMem.toFixed(1)}%`}
            icon={Cpu}
          />
          <StatCard
            title="Failed Instances"
            value={metrics.failedInstances.length}
            icon={AlertTriangle}
          />
          <StatCard
            title="24h Requests"
            value={metrics.recentRequests24h}
            icon={Activity}
          />
        </div>

        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Server Instances</h2>
          <InstanceStatusGrid
            instances={metrics.instances.map((i) => ({
              ...i,
              lastHeartbeat: i.lastHeartbeat.toISOString(),
            }))}
          />
        </section>

        <section className="mt-10">
          <MetricsCharts
            hourlyRequests={hourlyRequests.map((r) => ({
              hour: r.hour,
              count: Number(r.count),
              avgTime: Math.round(r.avg_time ?? 0),
            }))}
            distributionByInstance={distributionByInstance.map((d) => ({
              instance: d.instanceName,
              count: d._count,
              avgResponseTime: Math.round(d._avg.responseTime ?? 0),
            }))}
          />
        </section>

        <Card className="mt-10">
          <CardHeader>
            <CardTitle>Failover Event History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4">Failed</th>
                    <th className="pb-2 pr-4">Redirected To</th>
                    <th className="pb-2 pr-4">Reason</th>
                    <th className="pb-2">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {failovers.map((f) => (
                    <tr key={f.id} className="border-b border-border/50">
                      <td className="py-2 pr-4 text-destructive">
                        {f.failedInstance}
                      </td>
                      <td className="py-2 pr-4 text-green-600">
                        {f.redirectedTo}
                      </td>
                      <td className="py-2 pr-4">{f.reason}</td>
                      <td className="py-2">
                        {new Date(f.timestamp).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {failovers.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-4 text-muted-foreground">
                        No failover events recorded
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
