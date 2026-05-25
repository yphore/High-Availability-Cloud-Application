import { NextRequest, NextResponse } from "next/server";
import { logRequest } from "@/services/logging.service";

export async function withRequestLogging(
  request: NextRequest,
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  const start = Date.now();
  let response: NextResponse;

  try {
    response = await handler();
  } catch (error) {
    const elapsed = Date.now() - start;
    await logRequest({
      route: request.nextUrl.pathname,
      method: request.method,
      responseTime: elapsed,
      statusCode: 500,
    }).catch(() => {});
    throw error;
  }

  const elapsed = Date.now() - start;

  if (request.nextUrl.pathname.startsWith("/api/")) {
    logRequest({
      route: request.nextUrl.pathname,
      method: request.method,
      responseTime: elapsed,
      statusCode: response.status,
    }).catch(() => {});
  }

  response.headers.set("X-Response-Time", `${elapsed}ms`);
  response.headers.set(
    "X-Instance-Name",
    process.env.INSTANCE_NAME || "app1"
  );

  return response;
}
