import { describe, expect, it, vi } from "vitest";

import { withRetry } from "@/lib/http/retry";

describe("withRetry", () => {
  it("returns the successful result after retries", async () => {
    let attempts = 0;

    const result = await withRetry(
      async () => {
        attempts += 1;
        if (attempts < 3) {
          throw new Error("transient");
        }
        return "ok";
      },
      { label: "test", attempts: 3, baseDelayMs: 1 }
    );

    expect(result).toBe("ok");
    expect(attempts).toBe(3);
  });

  it("throws final error when retries are exhausted", async () => {
    const fn = vi.fn(async () => {
      throw new Error("always failing");
    });

    await expect(withRetry(fn, { label: "fail", attempts: 2, baseDelayMs: 1 })).rejects.toThrow("always failing");
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
