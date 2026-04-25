export type RouteClass = "public" | "authenticated";

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

type RateLimitDecision = {
  allowed: boolean;
  remaining: number;
  resetAt: number;
};

type GlobalRateLimitStore = typeof globalThis & {
  __vaRateLimitStore?: Map<string, RateLimitBucket>;
};

function getStore() {
  const globalStore = globalThis as GlobalRateLimitStore;

  if (!globalStore.__vaRateLimitStore) {
    globalStore.__vaRateLimitStore = new Map<string, RateLimitBucket>();
  }

  return globalStore.__vaRateLimitStore;
}

function parsePositiveInt(value: string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

export function classifyApiRoute(pathname: string): RouteClass {
  if (pathname.startsWith("/api/retell/webhook")) {
    return "public";
  }

  if (pathname.startsWith("/api/billing/webhook")) {
    return "public";
  }

  if (pathname.startsWith("/api/auth")) {
    return "public";
  }

  return "authenticated";
}

export function getRateLimitPolicy(routeClass: RouteClass) {
  if (routeClass === "public") {
    return {
      limit: parsePositiveInt(process.env.RATE_LIMIT_PUBLIC_MAX, 60),
      windowMs: parsePositiveInt(process.env.RATE_LIMIT_PUBLIC_WINDOW_MS, 60_000)
    };
  }

  return {
    limit: parsePositiveInt(process.env.RATE_LIMIT_AUTH_MAX, 240),
    windowMs: parsePositiveInt(process.env.RATE_LIMIT_AUTH_WINDOW_MS, 60_000)
  };
}

export function consumeRateLimit(params: { key: string; limit: number; windowMs: number; now?: number }): RateLimitDecision {
  const now = params.now ?? Date.now();
  const store = getStore();
  const current = store.get(params.key);

  if (!current || current.resetAt <= now) {
    const next: RateLimitBucket = {
      count: 1,
      resetAt: now + params.windowMs
    };
    store.set(params.key, next);
    return { allowed: true, remaining: Math.max(params.limit - 1, 0), resetAt: next.resetAt };
  }

  current.count += 1;
  store.set(params.key, current);

  const allowed = current.count <= params.limit;
  const remaining = allowed ? Math.max(params.limit - current.count, 0) : 0;
  return {
    allowed,
    remaining,
    resetAt: current.resetAt
  };
}

export function getRateLimitKey(params: { ip: string; routeClass: RouteClass }) {
  return `${params.routeClass}:${params.ip}`;
}
