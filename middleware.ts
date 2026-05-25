import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const COOKIE_NAME = "ha_auth_token";

const publicPaths = ["/", "/login", "/register"];
const publicApiPaths = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/health",
];

const adminPaths = ["/admin"];
const adminApiPaths = ["/api/admin", "/api/monitoring"];

function getSecret(): Uint8Array {
  return new TextEncoder().encode(
    process.env.JWT_SECRET || "development-secret-change-me"
  );
}

async function verifyAuthToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return payload as { role?: string; userId?: string };
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  // API routes - allow public auth and health
  if (pathname.startsWith("/api/")) {
    const isPublicApi = publicApiPaths.some((p) => pathname.startsWith(p));
    if (isPublicApi) {
      return NextResponse.next();
    }

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const payload = await verifyAuthToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired token" },
        { status: 401 }
      );
    }

    const isAdminApi = adminApiPaths.some((p) => pathname.startsWith(p));
    if (isAdminApi && payload.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Admin access required" },
        { status: 403 }
      );
    }

    const response = NextResponse.next();
    response.headers.set("x-user-id", payload.userId || "");
    response.headers.set("x-user-role", payload.role || "");
    return response;
  }

  // Page routes
  const isPublicPage =
    publicPaths.includes(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon");

  if (isPublicPage) {
    if (token && (pathname === "/login" || pathname === "/register")) {
      const payload = await verifyAuthToken(token);
      if (payload) {
        const dest =
          payload.role === "ADMIN" ? "/admin/dashboard" : "/dashboard";
        return NextResponse.redirect(new URL(dest, request.url));
      }
    }
    return NextResponse.next();
  }

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const payload = await verifyAuthToken(token);
  if (!payload) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(COOKIE_NAME);
    return response;
  }

  const isAdminPage = adminPaths.some((p) => pathname.startsWith(p));
  if (isAdminPage && payload.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
