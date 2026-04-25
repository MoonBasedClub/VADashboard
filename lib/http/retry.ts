import { logger } from "@/lib/observability/logger";

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: { label: string; attempts?: number; baseDelayMs?: number }
): Promise<T> {
  const attempts = options.attempts ?? 3;
  const baseDelayMs = options.baseDelayMs ?? 300;

  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      logger.warn("Retryable operation failed", {
        label: options.label,
        attempt,
        attempts,
        error
      });

      if (attempt < attempts) {
        const delayMs = baseDelayMs * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }

  throw lastError;
}
