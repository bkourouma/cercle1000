type LogLevel = "info" | "warn" | "error";

function write(level: LogLevel, message: string, context?: Record<string, unknown>) {
  const payload = {
    level,
    message,
    context,
    timestamp: new Date().toISOString()
  };

  const serialized = JSON.stringify(payload);

  if (level === "error") {
    console.error(serialized);
    return;
  }

  if (level === "warn") {
    console.warn(serialized);
    return;
  }

  console.info(serialized);
}

export function logInfo(message: string, context?: Record<string, unknown>) {
  write("info", message, context);
}

export function logWarn(message: string, context?: Record<string, unknown>) {
  write("warn", message, context);
}

export function logError(message: string, context?: Record<string, unknown>) {
  write("error", message, context);
}
