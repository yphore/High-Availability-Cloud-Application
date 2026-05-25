import { prisma } from "@/lib/prisma";
import { jsonSuccess } from "@/lib/api-response";

export async function GET() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: {
        select: { sessions: true, requestLogs: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return jsonSuccess({ users });
}
