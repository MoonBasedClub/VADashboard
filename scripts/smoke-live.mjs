#!/usr/bin/env node

const DEFAULT_TIMEOUT_MS = Number(process.env.SMOKE_TIMEOUT_MS ?? 15000);
const BASE_URL = (process.env.SMOKE_BASE_URL ?? "").trim().replace(/\/$/, "");
const SESSION_COOKIE = (process.env.SMOKE_SESSION_COOKIE ?? "").trim();
const RETELL_WEBHOOK_SECRET = process.env.RETELL_WEBHOOK_SECRET ?? "";

function failNow(message) {
  console.error(`\n[smoke] FAIL: ${message}`);
  process.exit(1);
}

function requireBaseUrl() {
  if (!BASE_URL) {
    failNow("Missing SMOKE_BASE_URL (example: https://staging.example.com)");
  }

  if (!/^https?:\/\//.test(BASE_URL)) {
    failNow(`SMOKE_BASE_URL must start with http:// or https://. Received: ${BASE_URL}`);
  }
}

function timeoutSignal(timeoutMs) {
  return AbortSignal.timeout(timeoutMs);
}

function withHeaders(headers = {}) {
  const merged = {
    Accept: "application/json",
    ...headers
  };

  if (SESSION_COOKIE) {
    merged.Cookie = SESSION_COOKIE;
  }

  return merged;
}

async function requestJson({ name, path, method = "GET", headers = {}, body, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const startedAt = Date.now();
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: withHeaders(headers),
    body,
    signal: timeoutSignal(timeoutMs)
  });

  const text = await response.text();
  let json;

  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  return {
    name,
    path,
    method,
    status: response.status,
    ok: response.ok,
    requestId: response.headers.get("x-request-id"),
    rateLimit: {
      limit: response.headers.get("x-rate-limit-limit"),
      remaining: response.headers.get("x-rate-limit-remaining"),
      reset: response.headers.get("x-rate-limit-reset")
    },
    securityHeaders: {
      frameOptions: response.headers.get("x-frame-options"),
      contentTypeOptions: response.headers.get("x-content-type-options")
    },
    elapsedMs: Date.now() - startedAt,
    text,
    json
  };
}

function printStepResult(result) {
  const status = result.ok ? "PASS" : "INFO";
  console.log(`\n[${status}] ${result.name}`);
  console.log(`  ${result.method} ${result.path}`);
  console.log(`  status=${result.status} elapsedMs=${result.elapsedMs} requestId=${result.requestId ?? "(missing)"}`);

  if (result.rateLimit.limit || result.rateLimit.remaining || result.rateLimit.reset) {
    console.log(
      `  rateLimit limit=${result.rateLimit.limit ?? "n/a"} remaining=${result.rateLimit.remaining ?? "n/a"} reset=${result.rateLimit.reset ?? "n/a"}`
    );
  }

  if (result.securityHeaders.frameOptions || result.securityHeaders.contentTypeOptions) {
    console.log(
      `  security x-frame-options=${result.securityHeaders.frameOptions ?? "n/a"} x-content-type-options=${result.securityHeaders.contentTypeOptions ?? "n/a"}`
    );
  }

  if (!result.ok && result.json?.error) {
    console.log(`  error code=${result.json.error.code ?? "n/a"} message=${result.json.error.message ?? "n/a"}`);
  }
}

function assertCondition(condition, message, context = {}) {
  if (!condition) {
    console.error("\n[smoke] Assertion failed:", message);
    if (Object.keys(context).length > 0) {
      console.error("[smoke] Context:", JSON.stringify(context, null, 2));
    }
    process.exit(1);
  }
}

function retellMalformedBody() {
  return "{\"event\":\"call_ended\",\"data\":{\"call_id\":\"smoke-call";
}

function retellSignature(rawBody) {
  return Buffer.from(`${rawBody}${RETELL_WEBHOOK_SECRET}`).toString("base64");
}

async function run() {
  requireBaseUrl();

  console.log("[smoke] Starting live integration smoke checks");
  console.log(`[smoke] Base URL: ${BASE_URL}`);
  console.log(`[smoke] Session cookie provided: ${SESSION_COOKIE ? "yes" : "no"}`);
  console.log(`[smoke] Retell webhook secret provided: ${RETELL_WEBHOOK_SECRET ? "yes" : "no"}`);

  const authResult = await requestJson({
    name: "Supabase session path",
    path: "/api/auth/session"
  });
  printStepResult(authResult);

  if (SESSION_COOKIE) {
    assertCondition(authResult.status === 200, "Expected authenticated /api/auth/session to return 200", {
      status: authResult.status,
      body: authResult.json ?? authResult.text
    });
    assertCondition(Boolean(authResult.json?.data?.organizationId), "Authenticated session response missing organizationId", {
      body: authResult.json ?? authResult.text
    });
  } else {
    assertCondition(authResult.status === 401, "Expected unauthenticated /api/auth/session to return 401", {
      status: authResult.status,
      body: authResult.json ?? authResult.text
    });
    assertCondition(authResult.json?.error?.code === "UNAUTHORIZED", "Expected UNAUTHORIZED error code from /api/auth/session", {
      body: authResult.json ?? authResult.text
    });
  }

  assertCondition(Boolean(authResult.requestId), "Missing x-request-id on /api/auth/session response");

  const stripePayload = {
    type: "checkout.session.completed",
    data: {
      object: {
        metadata: {
          organizationId: "",
          planCode: "base"
        },
        customer: "smoke_customer",
        subscription: "smoke_subscription"
      }
    }
  };

  const stripeResult = await requestJson({
    name: "Stripe webhook integration path",
    path: "/api/billing/webhook",
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(stripePayload)
  });
  printStepResult(stripeResult);

  assertCondition(stripeResult.status === 202, "Expected /api/billing/webhook to return 202", {
    status: stripeResult.status,
    body: stripeResult.json ?? stripeResult.text
  });
  assertCondition(Boolean(stripeResult.json?.data?.received), "Expected /api/billing/webhook response data.received=true", {
    body: stripeResult.json ?? stripeResult.text
  });
  assertCondition(Boolean(stripeResult.requestId), "Missing x-request-id on /api/billing/webhook response");

  const malformedRetellBody = retellMalformedBody();
  const retellHeaders = {
    "Content-Type": "application/json"
  };

  if (RETELL_WEBHOOK_SECRET) {
    retellHeaders["x-retell-signature"] = retellSignature(malformedRetellBody);
  }

  const retellResult = await requestJson({
    name: "Retell webhook integration path (safe malformed payload)",
    path: "/api/retell/webhook",
    method: "POST",
    headers: retellHeaders,
    body: malformedRetellBody
  });
  printStepResult(retellResult);

  assertCondition(retellResult.status === 400, "Expected /api/retell/webhook malformed payload to return 400", {
    status: retellResult.status,
    body: retellResult.json ?? retellResult.text
  });
  assertCondition(retellResult.json?.error?.code === "INVALID_WEBHOOK_PAYLOAD", "Expected INVALID_WEBHOOK_PAYLOAD code", {
    body: retellResult.json ?? retellResult.text
  });
  assertCondition(Boolean(retellResult.requestId), "Missing x-request-id on /api/retell/webhook response");

  if (RETELL_WEBHOOK_SECRET) {
    const signatureGuardProbe = await requestJson({
      name: "Retell signature guard",
      path: "/api/retell/webhook",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-retell-signature": "invalid-signature"
      },
      body: JSON.stringify({
        event: "call_ended",
        data: {
          call_id: `smoke-signature-${Date.now()}`
        }
      })
    });

    printStepResult(signatureGuardProbe);

    assertCondition(signatureGuardProbe.status === 401, "Expected invalid Retell signature to return 401", {
      status: signatureGuardProbe.status,
      body: signatureGuardProbe.json ?? signatureGuardProbe.text
    });
    assertCondition(signatureGuardProbe.json?.error?.code === "INVALID_WEBHOOK_SIGNATURE", "Expected INVALID_WEBHOOK_SIGNATURE code", {
      body: signatureGuardProbe.json ?? signatureGuardProbe.text
    });
  }

  console.log("\n[smoke] SUCCESS: live integration smoke checks passed");
}

run().catch((error) => {
  console.error("\n[smoke] Unhandled failure:", error instanceof Error ? error.message : error);
  process.exit(1);
});
