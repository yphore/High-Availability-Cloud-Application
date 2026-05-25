import { PrismaClient, Role, InstanceStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const adminPassword = await bcrypt.hash("Admin@123", 12);
  const userPassword = await bcrypt.hash("User@123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@ha-cloud.local" },
    update: {},
    create: {
      name: "System Admin",
      email: "admin@ha-cloud.local",
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@ha-cloud.local" },
    update: {},
    create: {
      name: "Demo User",
      email: "user@ha-cloud.local",
      password: userPassword,
      role: Role.USER,
    },
  });

  const instances = [
    { name: "app1", port: 3001 },
    { name: "app2", port: 3002 },
    { name: "app3", port: 3003 },
  ];

  for (const inst of instances) {
    await prisma.serverInstance.upsert({
      where: { name: inst.name },
      update: { status: InstanceStatus.HEALTHY, lastHeartbeat: new Date() },
      create: {
        name: inst.name,
        port: inst.port,
        status: InstanceStatus.HEALTHY,
        cpuUsage: Math.random() * 30 + 10,
        memoryUsage: Math.random() * 40 + 20,
        uptime: Math.floor(Math.random() * 86400),
        lastHeartbeat: new Date(),
      },
    });
  }

  // Sample request logs for charts
  const routes = ["/api/health", "/api/auth/me", "/dashboard", "/api/monitoring/metrics"];
  const methods = ["GET", "POST"];
  const instanceNames = ["app1", "app2", "app3"];

  for (let i = 0; i < 50; i++) {
    await prisma.requestLog.create({
      data: {
        route: routes[i % routes.length],
        method: methods[i % methods.length],
        responseTime: Math.floor(Math.random() * 500) + 20,
        statusCode: i % 15 === 0 ? 500 : 200,
        instanceName: instanceNames[i % 3],
        userId: i % 2 === 0 ? user.id : admin.id,
        timestamp: new Date(Date.now() - i * 60000),
      },
    });
  }

  await prisma.failoverLog.createMany({
    data: [
      {
        failedInstance: "app2",
        redirectedTo: "app1",
        reason: "Health check failed - connection refused",
        timestamp: new Date(Date.now() - 3600000),
      },
      {
        failedInstance: "app3",
        redirectedTo: "app2",
        reason: "Instance timeout after max_fails threshold",
        timestamp: new Date(Date.now() - 7200000),
      },
    ],
  });

  await prisma.systemLog.createMany({
    data: [
      { type: "AUTH", message: "Admin login successful", instanceName: "app1" },
      { type: "SERVER_STATUS", message: "Heartbeat received", instanceName: "app1" },
      { type: "FAILOVER", message: "Traffic rerouted from app2 to app1", instanceName: "app1" },
    ],
  });

  console.log("Seed completed.");
  console.log("Admin: admin@ha-cloud.local / Admin@123");
  console.log("User:  user@ha-cloud.local / User@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
