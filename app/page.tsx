import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/layout/navbar";
import { getCurrentUser } from "@/lib/auth";
import {
  Cloud,
  Shield,
  Activity,
  Server,
  GitBranch,
  BarChart3,
} from "lucide-react";

export default async function HomePage() {
  const user = await getCurrentUser();

  const features = [
    {
      icon: Server,
      title: "Multi-Instance Deployment",
      description: "Three app instances on ports 3001-3003 simulating distributed cloud nodes.",
    },
    {
      icon: GitBranch,
      title: "Nginx Load Balancing",
      description: "Round Robin, Least Connections, and IP Hash algorithms with automatic failover.",
    },
    {
      icon: Activity,
      title: "Health Monitoring",
      description: "Real-time CPU, memory, uptime tracking with heartbeat and health-check APIs.",
    },
    {
      icon: BarChart3,
      title: "Admin Dashboard",
      description: "Charts, metrics, failover logs, and instance visualization for administrators.",
    },
    {
      icon: Shield,
      title: "JWT & RBAC",
      description: "Secure authentication with ADMIN and USER roles and protected routes.",
    },
    {
      icon: Cloud,
      title: "Local Cloud Simulation",
      description: "Full HA stack runnable on a student laptop without paid cloud services.",
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar
        user={
          user
            ? { name: user.email.split("@")[0], role: user.role }
            : null
        }
      />
      <main>
        <section className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            High Availability Cloud Application
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Load Balancing & Failover Mechanism — MCA Final Semester Project.
            Simulate distributed cloud infrastructure locally with PM2, Nginx, and PostgreSQL.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            {user ? (
              <Link
                href={
                  user.role === "ADMIN"
                    ? "/admin/dashboard"
                    : "/dashboard"
                }
              >
                <Button size="lg">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/register">
                  <Button size="lg">Get Started</Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline">
                    Login
                  </Button>
                </Link>
              </>
            )}
            <Link href="/docs">
              <Button size="lg" variant="secondary">
                Documentation
              </Button>
            </Link>
          </div>
        </section>

        <section className="container mx-auto px-4 pb-20">
          <h2 className="mb-8 text-center text-2xl font-semibold">Key Features</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <Card key={f.title}>
                <CardHeader>
                  <f.icon className="mb-2 h-8 w-8 text-primary" />
                  <CardTitle className="text-lg">{f.title}</CardTitle>
                  <CardDescription>{f.description}</CardDescription>
                </CardHeader>
                <CardContent />
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
