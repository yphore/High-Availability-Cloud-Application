import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const docLinks = [
  { href: "/docs#setup", title: "Setup Guide", desc: "Install and run locally" },
  { href: "/docs#architecture", title: "Architecture", desc: "System design overview" },
  { href: "/docs#api", title: "API Reference", desc: "All REST endpoints" },
  { href: "/docs#load-balancing", title: "Load Balancing", desc: "Nginx algorithms explained" },
  { href: "/docs#failover", title: "Failover Workflow", desc: "How failover works" },
  { href: "/docs#testing", title: "Testing", desc: "Unit, integration, stress tests" },
];

export default function DocsPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="container mx-auto max-w-4xl px-4 py-12 prose prose-slate dark:prose-invert">
        <h1>Documentation</h1>
        <p className="lead">
          Complete guide for the High Availability Cloud Application MCA project.
        </p>

        <div className="not-prose my-8 grid gap-4 sm:grid-cols-2">
          {docLinks.map((d) => (
            <Card key={d.href}>
              <CardHeader>
                <CardTitle className="text-base">
                  <Link href={d.href} className="hover:text-primary">
                    {d.title}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {d.desc}
              </CardContent>
            </Card>
          ))}
        </div>

        <section id="setup">
          <h2>Setup Guide</h2>
          <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
{`# Prerequisites: Node 20+, PostgreSQL 16+, PM2, Nginx (optional)

# 1. Clone and setup
.\\scripts\\setup.ps1

# 2. Single instance dev
npm run dev

# 3. Multi-instance (3 terminals or script)
.\\scripts\\start-instances.ps1

# 4. PM2 production mode
npm run build
npm run pm2:start

# 5. Nginx load balancer
nginx -c nginx/nginx.conf -p .`}
          </pre>
        </section>

        <section id="architecture">
          <h2>Architecture</h2>
          <pre className="bg-muted p-4 rounded-lg text-sm">
{`Client → Nginx (:8080) → [app1:3001, app2:3002, app3:3003]
                              ↓
                         PostgreSQL
                              ↓
                    Prisma ORM + Monitoring`}
          </pre>
          <p>
            Three identical Next.js instances share one PostgreSQL database.
            Nginx distributes HTTP traffic and fails over when an instance is unhealthy.
            Each instance reports heartbeats and metrics to the database.
          </p>
        </section>

        <section id="api">
          <h2>API Reference</h2>
          <table>
            <thead>
              <tr><th>Method</th><th>Endpoint</th><th>Auth</th></tr>
            </thead>
            <tbody>
              <tr><td>POST</td><td>/api/auth/register</td><td>Public</td></tr>
              <tr><td>POST</td><td>/api/auth/login</td><td>Public</td></tr>
              <tr><td>POST</td><td>/api/auth/logout</td><td>User</td></tr>
              <tr><td>GET</td><td>/api/auth/me</td><td>User</td></tr>
              <tr><td>GET</td><td>/api/health</td><td>Public</td></tr>
              <tr><td>GET</td><td>/api/monitoring/*</td><td>Admin</td></tr>
              <tr><td>GET</td><td>/api/admin/*</td><td>Admin</td></tr>
            </tbody>
          </table>
        </section>

        <section id="load-balancing">
          <h2>Load Balancing</h2>
          <p>See <code>nginx/nginx.conf</code> for three upstream configurations:</p>
          <ul>
            <li><strong>Round Robin</strong> — Default, sequential distribution</li>
            <li><strong>Least Connections</strong> — Routes to least busy server</li>
            <li><strong>IP Hash</strong> — Sticky sessions by client IP</li>
          </ul>
        </section>

        <section id="failover">
          <h2>Failover Workflow</h2>
          <ol>
            <li>Nginx sends request to upstream server</li>
            <li>If server fails (timeout/502/503/504), <code>proxy_next_upstream</code> retries</li>
            <li>After <code>max_fails</code>, server marked down for <code>fail_timeout</code></li>
            <li>Heartbeat system marks stale instances UNHEALTHY in DB</li>
            <li>Failover events logged in FailoverLog table</li>
          </ol>
        </section>

        <section id="testing">
          <h2>Testing</h2>
          <pre className="bg-muted p-4 rounded-lg text-sm">
{`npm test                    # Unit tests
RUN_INTEGRATION=true npm test  # Integration (app running)
k6 run scripts/k6-load-test.js # Stress test`}
          </pre>
          <p>See <Link href="/docs/stress-testing">docs/stress-testing.md</Link> for JMeter guide.</p>
        </section>

        <section id="er-diagram">
          <h2>ER Diagram Description</h2>
          <ul>
            <li>User 1→* Session</li>
            <li>User 1→* RequestLog (optional)</li>
            <li>ServerInstance — standalone registry of app nodes</li>
            <li>FailoverLog, HealthLog, SystemLog — audit and monitoring tables</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
