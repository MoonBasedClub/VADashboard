import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { applySecurityHeaders } from "@/lib/security/headers";
import { classifyApiRoute, consumeRateLimit, getRateLimitKey, getRateLimitPolicy } from "@/lib/security/rate-limit";

function getClientIp(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip") || "unknown";
}

function getRequestId(request: NextRequest) {
  return request.headers.get("x-request-id") || crypto.randomUUID();
}

export function middleware(request: NextRequest) {
  const requestId = getRequestId(request);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-request-id", requestId);

  const routeClass = classifyApiRoute(request.nextUrl.pathname);
  const policy = getRateLimitPolicy(routeClass);
  const key = getRateLimitKey({ ip: getClientIp(request), routeClass });
  const decision = consumeRateLimit({
    key,
    limit: policy.limit,
    windowMs: policy.windowMs
  });

  if (!decision.allowed) {
    const response = NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Too many requests"
        }
      },
      { status: 429 }
    );

    response.headers.set("x-request-id", requestId);
    response.headers.set("x-rate-limit-limit", String(policy.limit));
    response.headers.set("x-rate-limit-remaining", "0");
    response.headers.set("x-rate-limit-reset", String(Math.ceil(decision.resetAt / 1000)));
    applySecurityHeaders(response.headers);
    return response;
  }

  const response = NextResponse.next({
    request: {
      headers: requestHeaders
    }
  });

  response.headers.set("x-request-id", requestId);
  response.headers.set("x-rate-limit-limit", String(policy.limit));
  response.headers.set("x-rate-limit-remaining", String(decision.remaining));
  response.headers.set("x-rate-limit-reset", String(Math.ceil(decision.resetAt / 1000)));
  applySecurityHeaders(response.headers);
  return response;
}

export const config = {
  matcher: ["/api/:path*"]
};
