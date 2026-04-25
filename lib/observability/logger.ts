type Meta = Record<string, unknown>;

function log(level: "info" | "warn" | "error", message: string, meta?: Meta) {
  const payload = {
    timestamp: new Date().toISOString(),
    level,
    message,
    meta
  };

  if (level === "error") {
    console.error(JSON.stringify(payload));
    return;
  }

  if (level === "warn") {
    console.warn(JSON.stringify(payload));
    return;
  }

  console.log(JSON.stringify(payload));
}

export const logger = {
  info: (message: string, meta?: Meta) => log("info", message, meta),
  warn: (message: string, meta?: Meta) => log("warn", message, meta),
  error: (message: string, meta?: Meta) => log("error", message, meta)
};
