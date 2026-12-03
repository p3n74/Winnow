/**
 * Cursor `--output-format stream-json --stream-partial-output` emits three
 * assistant event shapes. Only deltas with timestamp_ms and no model_call_id
 * carry new text; the other two are duplicate flushes.
 * https://cursor.com/docs/cli/reference/output-format
 */
export function shouldAppendAssistantStreamEvent(data: unknown): boolean {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return false;
  }
  const rec = data as Record<string, unknown>;
  if (rec.type !== "assistant") {
    return false;
  }
  const hasTimestamp = rec.timestamp_ms != null && rec.timestamp_ms !== "";
  const hasModelCallId = rec.model_call_id != null && rec.model_call_id !== "";
  return hasTimestamp && !hasModelCallId;
}

export function assistantTextFromStreamEvent(data: unknown): string {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return "";
  }
  const rec = data as Record<string, unknown>;
  const message = rec.message;
  if (!message || typeof message !== "object" || Array.isArray(message)) {
    return "";
  }
  const content = (message as { content?: unknown }).content;
  if (!Array.isArray(content)) {
    return "";
  }
  return content
    .map((part) => {
      if (!part || typeof part !== "object") {
        return "";
      }
      const text = (part as { text?: unknown }).text;
      return typeof text === "string" ? text : "";
    })
    .join("");
}

export type StdoutLineState = {
  buffer: string;
  dropUntilNewline: boolean;
};

/**
 * Split a stdout chunk into newline-terminated lines.
 * When the buffer passes `maxBuffer`, discard through the next newline instead of keeping a broken tail.
 */
export function takeCompleteStdoutLines(
  state: StdoutLineState,
  chunk: string,
  maxBuffer: number,
): { lines: string[]; dropped: boolean } {
  let buffer = state.buffer + chunk;
  let dropped = false;
  if (buffer.length > maxBuffer) {
    dropped = true;
    const newlineAt = buffer.lastIndexOf("\n");
    if (newlineAt === -1) {
      state.buffer = "";
      state.dropUntilNewline = true;
      return { lines: [], dropped: true };
    }
    const complete = buffer.slice(0, newlineAt);
    state.buffer = "";
    state.dropUntilNewline = true;
    return { lines: complete.split("\n"), dropped: true };
  }
  if (state.dropUntilNewline) {
    const newlineAt = buffer.indexOf("\n");
    if (newlineAt === -1) {
      state.buffer = "";
      return { lines: [], dropped };
    }
    buffer = buffer.slice(newlineAt + 1);
    state.dropUntilNewline = false;
  }
  const parts = buffer.split("\n");
  state.buffer = parts.pop() ?? "";
  return { lines: parts, dropped };
}

/** Leftover stdout is usable only when it is one complete JSON value. */
export function trailingJsonLine(buffer: string): string | null {
  const line = buffer.trim();
  if (!line) {
    return null;
  }
  try {
    JSON.parse(line);
    return line;
  } catch {
    return null;
  }
}
