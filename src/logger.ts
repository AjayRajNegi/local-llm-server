import { config } from "./config";

const levels = { debug: 10, info: 20, warn: 30, error: 40 } as const;

function write(level: keyof typeof levels, message: string, fields?: Record<string, unknown>) {
  if (levels[level] < levels[config.LOG_LEVEL]) return;
  // Never log request bodies, CER text, authorization headers, or model output.
  console.log(JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(fields ?? {})
  }));
}

export const logger = {
  debug: (message: string, fields?: Record<string, unknown>) => write("debug", message, fields),
  info: (message: string, fields?: Record<string, unknown>) => write("info", message, fields),
  warn: (message: string, fields?: Record<string, unknown>) => write("warn", message, fields),
  error: (message: string, fields?: Record<string, unknown>) => write("error", message, fields)
};
