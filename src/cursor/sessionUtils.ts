import { exec } from "node:child_process";
import { promisify } from "node:util";
import { homedir } from "node:os";
import { basename, isAbsolute, join, relative, resolve } from "node:path";
import { open, readdir, realpath, stat } from "node:fs/promises";

const execAsync = promisify(exec);

export type SessionSummary = {
  id: string;
  file: string;
  updatedAt: string;
  preview: string;
  /** Cursor `--resume` UUID when this row is a Winnow-local session that already captured one. */
  cursorSessionId?: string;
  status?: "running" | "done" | "error";
  startedAt?: string;
  source?: string;
  projectRoot?: string;
};

const CURSOR_CHAT_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Cursor `--resume` only accepts chat UUIDs. Winnow's `<timestamp>-<rand>` ids are not valid. */
export function isCursorChatSessionId(value: string): boolean {
  return CURSOR_CHAT_ID_RE.test(String(value || "").trim());
}

/** Session ids are filename stems. Reject path separators and `..`. */
export function isSafeSessionId(id: string): boolean {
  const value = String(id || "").trim();
  return Boolean(value) && !value.includes("/") && !value.includes("\\") && !value.includes("..");
}

/** Absolute path of `{sessionsDir}/{id}.json`, refused when it leaves `sessionsDir`. */
export function sessionRecordFilePath(sessionsDir: string, id: string): string {
  if (!isSafeSessionId(id)) {
    throw new Error("invalid session id");
  }
  const root = resolve(sessionsDir);
  const target = resolve(root, `${id.trim()}.json`);
  const rel = relative(root, target);
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) {
    throw new Error("session path escapes sessions directory");
  }
  return target;
}

export const MAX_TRANSCRIPT_LIST = 50;
const TRANSCRIPT_PREVIEW_TAIL_BYTES = 8192;

export function clampTranscriptListLimit(limit: number): number {
  if (!Number.isFinite(limit) || limit < 1) {
    return 20;
  }
  return Math.min(MAX_TRANSCRIPT_LIST, Math.floor(limit));
}

/** True when `requestedDir` is the allowed directory or a folder inside it. */
export function isTranscriptDirAllowed(requestedDir: string, allowedDirs: string[]): boolean {
  const abs = resolve(requestedDir);
  return allowedDirs.some((dir) => {
    const root = resolve(dir);
    if (abs === root) {
      return true;
    }
    const rel = relative(root, abs);
    return Boolean(rel) && !rel.startsWith("..") && !isAbsolute(rel);
  });
}

export function resolveCursorResumeId(input: {
  payloadSessionId?: string;
  payloadCursorSessionId?: string;
  storedCursorSessionId?: string;
  resumeArgIds?: string[];
}): { resumeId: string; droppedArgIds: string[] } {
  const payload = String(input.payloadSessionId || "").trim();
  const fromClient = String(input.payloadCursorSessionId || "").trim();
  const stored = String(input.storedCursorSessionId || "").trim();
  const args = (input.resumeArgIds || []).map((id) => String(id || "").trim()).filter(Boolean);
  const droppedArgIds = args.filter((id) => !isCursorChatSessionId(id));
  const fromArgs = args.find((id) => isCursorChatSessionId(id)) || "";
  const fromPayload = isCursorChatSessionId(payload) ? payload : "";
  const fromHint = isCursorChatSessionId(fromClient) ? fromClient : "";
  const fromStored = isCursorChatSessionId(stored) ? stored : "";
  return {
    resumeId: fromHint || fromPayload || fromStored || fromArgs,
    droppedArgIds,
  };
}

/**
 * Cursor stores transcripts under ~/.cursor/projects/<workspace-id>/agent-transcripts
 * where <workspace-id> is derived from the absolute workspace path (slashes → hyphens).
 * On Windows, drive letters are lowercased and the colon is folded into the first hyphen
 * (e.g. C:\\Users\\x → c-Users-x), matching Cursor's folder naming.
 */
export function cursorProjectIdFromWorkspaceRoot(absoluteWorkspacePath: string): string {
  const abs = resolve(absoluteWorkspacePath);
  const normalized = abs.replace(/\\/g, "/");
  if (/^[A-Za-z]:\//.test(normalized)) {
    const drive = normalized[0].toLowerCase();
    const tail = normalized.slice(3).replace(/\//g, "-");
    return `${drive}-${tail}`;
  }
  return normalized.replace(/^\/+/, "").replace(/\//g, "-");
}

export function agentTranscriptDirForWorkspaceRoot(absoluteWorkspacePath: string): string {
  const workspaceId = cursorProjectIdFromWorkspaceRoot(absoluteWorkspacePath);
  return join(homedir(), ".cursor", "projects", workspaceId, "agent-transcripts");
}

async function resolvedWorkspaceRootsForTranscripts(projectRootAbsolute: string): Promise<string[]> {
  const roots = new Set<string>([resolve(projectRootAbsolute)]);
  try {
    roots.add(await realpath(resolve(projectRootAbsolute)));
  } catch {
    // keep primary only
  }
  return [...roots];
}

async function readTranscriptPreviewTail(file: string): Promise<string> {
  const handle = await open(file, "r");
  try {
    const info = await handle.stat();
    const start = Math.max(0, info.size - TRANSCRIPT_PREVIEW_TAIL_BYTES);
    const length = info.size - start;
    if (length <= 0) {
      return "(no text preview)";
    }
    const buf = Buffer.alloc(length);
    await handle.read(buf, 0, length, start);
    const lines = buf.toString("utf8").split("\n").filter(Boolean);
    if (start > 0 && lines.length > 1) {
      lines.shift();
    }
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      try {
        const row = JSON.parse(lines[i]) as Record<string, unknown>;
        const preview = readStringDeep(row).slice(0, 160);
        if (preview) {
          return preview;
        }
      } catch {
        // ignore malformed line
      }
    }
    return "(no text preview)";
  } finally {
    await handle.close();
  }
}

async function readTranscriptSummariesInDir(transcriptDir: string, limit = 20): Promise<SessionSummary[]> {
  const cap = clampTranscriptListLimit(limit);
  let names: string[];
  try {
    names = (await readdir(transcriptDir)).filter((name) => name.endsWith(".jsonl"));
  } catch {
    return [];
  }

  const ranked: Array<{ file: string; mtimeMs: number; updatedAt: string }> = [];
  for (const name of names) {
    const file = join(transcriptDir, name);
    try {
      const fileInfo = await stat(file);
      ranked.push({ file, mtimeMs: fileInfo.mtimeMs, updatedAt: fileInfo.mtime.toISOString() });
    } catch {
      // ignore unreadable files
    }
  }
  ranked.sort((a, b) => b.mtimeMs - a.mtimeMs);

  const summaries: SessionSummary[] = [];
  for (const item of ranked.slice(0, cap)) {
    try {
      const preview = await readTranscriptPreviewTail(item.file);
      summaries.push({
        id: basename(item.file).replace(/\.jsonl$/, ""),
        file: item.file,
        updatedAt: item.updatedAt,
        preview,
      });
    } catch {
      // ignore errors for specific files
    }
  }
  return summaries;
}

/**
 * List Cursor agent transcript sessions for a project folder, scanning every transcript
 * directory Cursor might use (resolved path vs realpath when the workspace is symlinked).
 */
export async function listCursorSessionsForWorkspaceRoot(
  projectRootAbsolute: string,
  limit = 20,
): Promise<SessionSummary[]> {
  const dirs = new Set<string>();
  for (const root of await resolvedWorkspaceRootsForTranscripts(projectRootAbsolute)) {
    dirs.add(agentTranscriptDirForWorkspaceRoot(root));
  }

  const cap = clampTranscriptListLimit(limit);
  const merged: SessionSummary[] = [];
  for (const dir of dirs) {
    merged.push(...(await readTranscriptSummariesInDir(dir, cap)));
  }

  const byId = new Map<string, SessionSummary>();
  for (const s of merged.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))) {
    const prev = byId.get(s.id);
    if (!prev || prev.updatedAt < s.updatedAt) {
      byId.set(s.id, s);
    }
  }

  return [...byId.values()]
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .slice(0, cap);
}

/** Locate a transcript JSONL for this session id under any Cursor project dir for the workspace. */
export async function findCursorTranscriptJsonlPath(
  sessionId: string,
  projectRootAbsolute: string,
): Promise<string | undefined> {
  const id = basename(sessionId.trim());
  for (const root of await resolvedWorkspaceRootsForTranscripts(projectRootAbsolute)) {
    const file = join(agentTranscriptDirForWorkspaceRoot(root), `${id}.jsonl`);
    try {
      await stat(file);
      return file;
    } catch {
      // try next root
    }
  }
  return undefined;
}

export function defaultAgentTranscriptDir(): string {
  return agentTranscriptDirForWorkspaceRoot(process.cwd());
}

export function getTranscriptDir(overrideDir?: string): string {
  return overrideDir || process.env.WINNOW_AGENT_TRANSCRIPTS_DIR || defaultAgentTranscriptDir();
}

export async function createCursorSession(
  cursorCommand = "cursor-agent",
  cwd?: string,
): Promise<string> {
  try {
    const { stdout } = await execAsync(`${cursorCommand} create-chat`, cwd ? { cwd } : {});
    return stdout.trim();
  } catch (error) {
    throw new Error(`Failed to create cursor session: ${(error as Error).message}`);
  }
}

function readStringDeep(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      const out = readStringDeep(item);
      if (out) return out;
    }
    return "";
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = ["content", "text", "message", "delta", "prompt", "body"];
    for (const key of keys) {
      if (key in obj) {
        const out = readStringDeep(obj[key]);
        if (out) return out;
      }
    }
  }
  return "";
}

export async function listCursorSessions(limit = 20, overrideDir?: string): Promise<SessionSummary[]> {
  const dir = getTranscriptDir(overrideDir);
  return readTranscriptSummariesInDir(dir, limit);
}
