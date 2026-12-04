// Minimal logger. Stdio reserves stdout for the MCP protocol, so every line
// goes to stderr. Tokens, Authorization headers and visitor messages never
// reach the log: callers pass only structured, non-personal metadata.

export type LogLevel = 'info' | 'warn' | 'error';

export interface Logger {
  info(message: string, meta?: Record<string, unknown>): void;
  warn(message: string, meta?: Record<string, unknown>): void;
  error(message: string, meta?: Record<string, unknown>): void;
}

const REDACTED = new Set([
  'authorization',
  'token',
  'access_token',
  'cookie',
  'set-cookie',
  'message',
  'query',
  'prompt',
  'text',
]);

function redact(meta: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    clean[key] = REDACTED.has(key.toLowerCase()) ? '[redacted]' : value;
  }
  return clean;
}

function write(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
  const line = {
    at: new Date().toISOString(),
    level,
    message,
    ...(meta ? redact(meta) : {}),
  };
  // Never log the raw arguments of a tool call; only the metadata passed here.
  process.stderr.write(`${JSON.stringify(line)}\n`);
}

export const logger: Logger = {
  info: (message, meta) => write('info', message, meta),
  warn: (message, meta) => write('warn', message, meta),
  error: (message, meta) => write('error', message, meta),
};

/** A logger that keeps tests and the stdio server quiet on demand. */
export const silentLogger: Logger = {
  info: () => undefined,
  warn: () => undefined,
  error: () => undefined,
};
