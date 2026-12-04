// Small adapters from the pure tool functions to the MCP `CallToolResult`
// shape. The JSON text is what a model reads; `structuredContent` is what a
// programmatic client reads. Both carry the same payload.

import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { ToolError } from '../errors.js';

export function okResult(payload: unknown): CallToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload as Record<string, unknown>,
  };
}

export function errorResult(error: ToolError): CallToolResult {
  const payload = { error: error.code, message: error.message };
  return {
    isError: true,
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    structuredContent: payload,
  };
}
