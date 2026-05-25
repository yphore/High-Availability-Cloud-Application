import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/layout/navbar";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Clock, User, BarChart2 } from "lucide-react";

export default async function UserDashboardPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/login");
  if (current.role === "ADMIN") redirect("/admin/dashboard");

  const user = await prisma.user.findUnique({
    where: { id: current.userId },
    include: {
      sessions: {
        where: { logoutTime: null },
        orderBy: { loginTime: "desc" },
        take: 1,
      },
    },
  });

  const stats = await prisma.requestLog.aggregate({
    where: { userId: current.userId },
    _count: true,
    _avg: { responseTime: true },
  });

  const recentLogs = await prisma.requestLog.findMany({
    where: { userId: current.userId },
    orderBy: { timestamp: "desc" },
    take: 10,
  });

  return (
    <div className="min-h-screen">
      <Navbar user={{ name: user?.name || "", role: current.role }} />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold">User Dashboard</h1>
        <p className="mt-2 text-muted-foreground">
          Welcome back, {user?.name}
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Requests"
            value={stats._count}
            icon={BarChart2}
          />
          <StatCard
            title="Avg Response"
            value={`${Math.round(stats._avg.responseTime ?? 0)}ms`}
            icon={Activity}
          />
          <StatCard
            title="Active Session"
            value={user?.sessions[0] ? "Yes" : "No"}
            icon={User}
          />
          <StatCard
            title="Member Since"
            value={
              user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString()
                : "-"
            }
            icon={Clock}
          />
        </div>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="text-muted-foreground">Email:</span> {user?.email}
            </p>
            <p>
              <span className="text-muted-foreground">Role:</span> {user?.role}
            </p>
            {user?.sessions[0] && (
              <p>
                <span className="text-muted-foreground">Login:</span>{" "}
                {new Date(user.sessions[0].loginTime).toLocaleString()}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Recent Request Logs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-2 pr-4">Route</th>
                    <th className="pb-2 pr-4">Method</th>
                    <th className="pb-2 pr-4">Status</th>
                    <th className="pb-2 pr-4">Time</th>
                    <th className="pb-2">Instance</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLogs.map((log) => (
                    <tr key={log.id} className="border-b border-border/50">
                      <td className="py-2 pr-4">{log.route}</td>
                      <td className="py-2 pr-4">{log.method}</td>
                      <td className="py-2 pr-4">{log.statusCode}</td>
                      <td className="py-2 pr-4">{log.responseTime}ms</td>
                      <td className="py-2">{log.instanceName}</td>
                    </tr>
                  ))}
                  {recentLogs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-4 text-muted-foreground">
                        No requests logged yet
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
