import { NextResponse } from "next/server";

import { isAppError } from "@/lib/http/errors";
import { logger } from "@/lib/observability/logger";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function fail(error: unknown) {
  if (isAppError(error)) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
          details: error.details
        }
      },
      { status: error.status }
    );
  }

  logger.error("Unhandled API error", { error });

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "Something went wrong"
      }
    },
    { status: 500 }
  );
}
