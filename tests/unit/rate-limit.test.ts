import { describe, expect, it } from "vitest";

import { classifyApiRoute, consumeRateLimit, getRateLimitKey } from "@/lib/security/rate-limit";

describe("rate limit helpers", () => {
  it("classifies public routes", () => {
    expect(classifyApiRoute("/api/retell/webhook")).toBe("public");
    expect(classifyApiRoute("/api/billing/webhook")).toBe("public");
    expect(classifyApiRoute("/api/auth/session")).toBe("public");
    expect(classifyApiRoute("/api/leads")).toBe("authenticated");
  });

  it("enforces windowed limits", () => {
    const key = getRateLimitKey({ ip: "127.0.0.1", routeClass: "public" });
    const now = Date.now();

    const first = consumeRateLimit({ key, limit: 2, windowMs: 1_000, now });
    const second = consumeRateLimit({ key, limit: 2, windowMs: 1_000, now });
    const third = consumeRateLimit({ key, limit: 2, windowMs: 1_000, now });

    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(true);
    expect(third.allowed).toBe(false);
  });

  it("resets after window", () => {
    const key = getRateLimitKey({ ip: "127.0.0.2", routeClass: "authenticated" });
    const now = Date.now();

    consumeRateLimit({ key, limit: 1, windowMs: 1_000, now });
    const blocked = consumeRateLimit({ key, limit: 1, windowMs: 1_000, now });
    const reset = consumeRateLimit({ key, limit: 1, windowMs: 1_000, now: now + 1_001 });

    expect(blocked.allowed).toBe(false);
    expect(reset.allowed).toBe(true);
  });
});
