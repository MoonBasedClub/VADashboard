import { AppError } from "@/lib/http/errors";

const RETELL_BASE_URL = "https://api.retellai.com";

function getRetellApiKey() {
  const apiKey = process.env.RETELL_API_KEY;

  if (!apiKey) {
    throw new AppError("RETELL_CONFIG_MISSING", "Missing RETELL_API_KEY", 500);
  }

  return apiKey;
}

export async function retellRequest<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${RETELL_BASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getRetellApiKey()}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {})
    }
  });

  if (!response.ok) {
    const message = await response.text();
    throw new AppError("RETELL_API_ERROR", message || "Retell API request failed", response.status);
  }

  return (await response.json()) as T;
}
