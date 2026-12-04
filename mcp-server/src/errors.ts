/**
 * A tool error with a stable machine code and a message a model can act on.
 * The HTTP server and the MCP registration both turn these into
 * `{ error, message }` results instead of hiding the failure.
 */
export class ToolError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'ToolError';
    this.code = code;
  }
}

export function isToolError(value: unknown): value is ToolError {
  return value instanceof ToolError;
}

export function asToolError(value: unknown): ToolError {
  if (isToolError(value)) return value;
  if (value instanceof Error) return new ToolError('internal_error', value.message);
  return new ToolError('internal_error', 'Unexpected error.');
}
