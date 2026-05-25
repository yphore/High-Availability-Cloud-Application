import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonSuccess } from "@/lib/api-response";
import { LogType } from "@prisma/client";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const type = searchParams.get("type") as LogType | null;
  const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10), 200);

  const [systemLogs, requestLogs] = await Promise.all([
    prisma.systemLog.findMany({
      where: type ? { type } : undefined,
      orderBy: { timestamp: "desc" },
      take: limit,
    }),
    prisma.requestLog.findMany({
      orderBy: { timestamp: "desc" },
      take: limit,
    }),
  ]);

  return jsonSuccess({ systemLogs, requestLogs });
}
