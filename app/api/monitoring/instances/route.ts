import { prisma } from "@/lib/prisma";
import { jsonSuccess } from "@/lib/api-response";
import { getInstanceName } from "@/lib/auth";

export async function GET() {
  const instances = await prisma.serverInstance.findMany({
    orderBy: { name: "asc" },
  });

  return jsonSuccess({
    instances,
    currentInstance: getInstanceName(),
    timestamp: new Date().toISOString(),
  });
}
