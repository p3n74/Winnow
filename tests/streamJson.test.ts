import { describe, expect, it } from "vitest";
import {
  assistantTextFromStreamEvent,
  shouldAppendAssistantStreamEvent,
  takeCompleteStdoutLines,
  trailingJsonLine,
  type StdoutLineState,
} from "../src/cursor/streamJson.js";

const delta = {
  type: "assistant",
  timestamp_ms: 1_700_000_000_000,
  message: { content: [{ type: "text", text: "I'll read the thesis. " }] },
};

const preToolFlush = {
  type: "assistant",
  timestamp_ms: 1_700_000_000_100,
  model_call_id: "call_abc",
  message: { content: [{ type: "text", text: "I'll read the thesis. Follow the thesis figure story." }] },
};

const finalFlush = {
  type: "assistant",
  message: { content: [{ type: "text", text: "Follow the thesis figure story." }] },
};

describe("shouldAppendAssistantStreamEvent", () => {
  it("appends streaming deltas with timestamp_ms and no model_call_id", () => {
    expect(shouldAppendAssistantStreamEvent(delta)).toBe(true);
  });

  it("skips the buffered flush before a tool call", () => {
    expect(shouldAppendAssistantStreamEvent(preToolFlush)).toBe(false);
  });

  it("skips the final turn flush that duplicates the full reply", () => {
    expect(shouldAppendAssistantStreamEvent(finalFlush)).toBe(false);
  });

  it("ignores non-assistant events", () => {
    expect(shouldAppendAssistantStreamEvent({ type: "result", result: "done" })).toBe(false);
  });
});

describe("assistantTextFromStreamEvent", () => {
  it("joins content text parts", () => {
    expect(assistantTextFromStreamEvent(delta)).toBe("I'll read the thesis. ");
    expect(
      assistantTextFromStreamEvent({
        type: "assistant",
        message: { content: [{ text: "Follow " }, { text: "the story." }] },
      }),
    ).toBe("Follow the story.");
  });
});

describe("takeCompleteStdoutLines", () => {
  it("drops an oversized line and ignores bytes until the next newline", () => {
    const state: StdoutLineState = { buffer: "", dropUntilNewline: false };
    const first = takeCompleteStdoutLines(state, "ok\n" + "x".repeat(20), 10);
    expect(first.dropped).toBe(true);
    expect(first.lines).toEqual(["ok"]);
    expect(state.buffer).toBe("");
    expect(state.dropUntilNewline).toBe(true);

    const mid = takeCompleteStdoutLines(state, "still-broken", 10);
    expect(mid.lines).toEqual([]);
    expect(state.dropUntilNewline).toBe(true);

    const after = takeCompleteStdoutLines(state, "tail\n{\"type\":\"result\"}\n", 100);
    expect(after.lines).toEqual(['{"type":"result"}']);
    expect(state.dropUntilNewline).toBe(false);
  });

  it("keeps a short trailing fragment for the next chunk", () => {
    const state: StdoutLineState = { buffer: "", dropUntilNewline: false };
    const taken = takeCompleteStdoutLines(state, "{\"a\":1}\n{\"b\":", 100);
    expect(taken.lines).toEqual(['{"a":1}']);
    expect(state.buffer).toBe('{"b":');
  });
});

describe("trailingJsonLine", () => {
  it("returns one complete JSON line and rejects fragments", () => {
    expect(trailingJsonLine('  {"type":"result"}  ')).toBe('{"type":"result"}');
    expect(trailingJsonLine('{"type":')).toBeNull();
    expect(trailingJsonLine("")).toBeNull();
  });
});
