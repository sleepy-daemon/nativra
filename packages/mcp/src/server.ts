import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { ITEM_REF, resolveProjectRoot, runCli, runCliWrite, type CliResult } from "./run-cli.js";

declare const __NATIVRA_VERSION__: string;
const VERSION = typeof __NATIVRA_VERSION__ === "string" ? __NATIVRA_VERSION__ : "0.0.0-dev";

const ITEM_TYPES = ["component", "block", "template", "hook", "utility", "theme", "style"] as const;

const cwd = z
  .string()
  .optional()
  .describe("Absolute path of the React Native / Expo project. Defaults to the directory the server was started in.");
const itemRef = z.string().regex(ITEM_REF, 'An item id like "button", or "<registry>/<id>"');

const text = (body: string, isError = false): CallToolResult => ({ content: [{ type: "text", text: body }], ...(isError ? { isError } : {}) });

/** The CLI's output as a tool result; a non-zero exit is an error result, not a thrown error. */
function fromCli(r: CliResult): CallToolResult {
  const out = [r.stdout.trim(), r.stderr.trim()].filter(Boolean).join("\n\n");
  const ok = r.code === 0;
  return text(out || (ok ? "Done." : `nativra-cli exited with code ${r.code}.`), !ok);
}

/**
 * JSON output, parsed and re-printed compactly; falls back to the raw text as an error.
 * `findingsExit1`: the command exits 1 to say "found something" (list --outdated, doctor), but
 * it also exits 1 on real failures. Only exit 1 *with* parseable JSON counts as a result.
 */
function fromJson(r: CliResult, { findingsExit1 = false } = {}): CallToolResult {
  const accepted = r.code === 0 || (findingsExit1 && r.code === 1);
  const start = r.stdout.search(/[[{]/);
  if (accepted && start >= 0) {
    try {
      return text(JSON.stringify(JSON.parse(r.stdout.slice(start))));
    } catch {
      // not JSON after all: report the text below
    }
  }
  if (r.code === 0) return fromCli(r);
  return text([r.stdout.trim(), r.stderr.trim()].filter(Boolean).join("\n\n") || `nativra-cli exited with code ${r.code}.`, true);
}

/** Runs a tool body, turning a thrown error (bad cwd) into an error result. */
async function guarded(body: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await body();
  } catch (err) {
    return text((err as Error).message, true);
  }
}

export function createServer(): McpServer {
  const server = new McpServer(
    { name: "nativra", version: VERSION },
    {
      instructions:
        "Nativra copies React Native UI source into the user's project (like shadcn/ui). Search or list to find items, " +
        "read nativra_info with includeDocs for usage, then nativra_add. Run nativra_init once if the project has no nativra.json. " +
        "Installed files belong to the user: never pass overwrite unless they asked, and use nativra_diff before updating edited files.",
    }
  );

  server.registerTool(
    "nativra_search",
    {
      title: "Search Nativra",
      description:
        "Search every configured registry by id, name, description or tag. Returns matching items with their type and status. " +
        "Set includeDocs to also inline the Markdown usage docs of the first 10 matches.",
      inputSchema: { query: z.string().max(100).regex(/^[^-]/, 'A search text that doesn\'t start with "-"'), includeDocs: z.boolean().optional(), cwd },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    ({ query, includeDocs, cwd: dir }) =>
      guarded(async () => fromJson(await runCli(["search", query, "--json", ...(includeDocs ? ["--docs"] : [])], await resolveProjectRoot(dir))))
  );

  server.registerTool(
    "nativra_list",
    {
      title: "List Nativra items",
      description:
        "List registry items, optionally of one type. With installed, list what this project has installed and whether updates exist; outdated narrows that to items with updates.",
      inputSchema: {
        type: z.enum(ITEM_TYPES).optional(),
        installed: z.boolean().optional(),
        outdated: z.boolean().optional(),
        cwd,
      },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    ({ type, installed, outdated, cwd: dir }) =>
      guarded(async () => {
        const args = ["list", "--json"];
        if (type) args.push("--type", type);
        if (outdated) args.push("--outdated");
        else if (installed) args.push("--installed");
        // list --outdated exits 1 when it finds updates: that is a result, not a failure.
        return fromJson(await runCli(args, await resolveProjectRoot(dir)), { findingsExit1: Boolean(outdated) });
      })
  );

  server.registerTool(
    "nativra_info",
    {
      title: "Nativra item details",
      description:
        "Metadata for one item: description, files, dependencies, platforms, installed version. includeDocs adds its Markdown usage docs (props, examples).",
      inputSchema: { item: itemRef, includeDocs: z.boolean().optional(), cwd },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    ({ item, includeDocs, cwd: dir }) =>
      guarded(async () => fromJson(await runCli(["info", item, "--json", ...(includeDocs ? ["--docs"] : [])], await resolveProjectRoot(dir))))
  );

  server.registerTool(
    "nativra_init",
    {
      title: "Initialize Nativra",
      description: "Create nativra.json in a React Native / Expo project, with detected defaults. Fails if one already exists.",
      inputSchema: { cwd },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    },
    ({ cwd: dir }) =>
      guarded(async () => fromCli(await runCliWrite(["init", "--yes"], await resolveProjectRoot(dir))))
  );

  server.registerTool(
    "nativra_add",
    {
      title: "Add Nativra items",
      description:
        "Copy items (and their registry dependencies) into the project, rewriting imports to its aliases. Existing files are kept unless overwrite is true. " +
        "installDependencies runs the project's package manager for npm dependencies.",
      inputSchema: {
        items: z.array(itemRef).min(1).max(20),
        dryRun: z.boolean().optional().describe("Show the plan without writing anything"),
        overwrite: z.boolean().optional().describe("Replace existing files (they are backed up first). Only when the user asked."),
        installDependencies: z.boolean().optional().describe("Install npm dependencies (default true)"),
        cwd,
      },
      annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    },
    ({ items, dryRun, overwrite, installDependencies = true, cwd: dir }) =>
      guarded(async () => {
        const args = ["add", ...items, "--yes", installDependencies ? "--install" : "--no-install"];
        if (dryRun) args.push("--dry-run");
        if (overwrite) args.push("--overwrite");
        return fromCli(await runCliWrite(args, await resolveProjectRoot(dir), 600_000));
      })
  );

  server.registerTool(
    "nativra_diff",
    {
      title: "Diff an installed item",
      description: "Compare an installed item's files with the registry's current version (unified diff). summary gives one line per file.",
      inputSchema: { item: itemRef, summary: z.boolean().optional(), cwd },
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    ({ item, summary, cwd: dir }) =>
      guarded(async () => fromCli(await runCli(["diff", item, ...(summary ? ["--summary"] : [])], await resolveProjectRoot(dir))))
  );

  server.registerTool(
    "nativra_update",
    {
      title: "Update installed items",
      description:
        "Update installed items (all when none are given) to the registry's version. Files the user edited are skipped and reported, never overwritten.",
      inputSchema: { items: z.array(itemRef).max(50).optional(), dryRun: z.boolean().optional(), cwd },
      annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    },
    ({ items = [], dryRun, cwd: dir }) =>
      guarded(async () => fromCli(await runCliWrite(["update", ...items, ...(dryRun ? ["--dry-run"] : [])], await resolveProjectRoot(dir), 600_000)))
  );

  server.registerTool(
    "nativra_doctor",
    {
      title: "Check the Nativra setup",
      description: "Check the project's Nativra setup (config, aliases, NativeWind, dependencies) and report problems.",
      inputSchema: { cwd },
      annotations: { readOnlyHint: true },
    },
    ({ cwd: dir }) => guarded(async () => fromJson(await runCli(["doctor", "--json"], await resolveProjectRoot(dir)), { findingsExit1: true }))
  );

  server.registerTool(
    "nativra_remove",
    {
      title: "Remove Nativra items",
      description:
        "Remove one or more installed items from the project. Refused when files have local edits or other items depend on it, unless force is set. The files are backed up first, so `nativra_rollback` can restore them. Only call when the user asked to remove the item.",
      inputSchema: {
        items: z.array(itemRef).min(1).max(20),
        force: z.boolean().optional().describe("Remove even when files are edited or other items depend on them. Only when the user asked."),
        cwd,
      },
      annotations: { readOnlyHint: false, destructiveHint: true },
    },
    ({ items, force, cwd: dir }) =>
      guarded(async () => fromCli(await runCliWrite(["remove", ...items, "--yes", ...(force ? ["--force"] : [])], await resolveProjectRoot(dir))))
  );

  server.registerTool(
    "nativra_rollback",
    {
      title: "Roll back the last operation on an item",
      description:
        "Undo the most recent change to an item that replaced or removed files (add with overwrite, update, remove, audit-fix). A plain add keeps no backup, so this fails for it: use nativra_remove to undo one. Restores the files to their state before that operation, from the matching backup snapshot. Refused when files were edited since: the user can run `nativra rollback <id> --force` themselves, which discards those edits for good. Use when a just-performed operation went wrong, or when the user asked to undo.",
      inputSchema: {
        item: itemRef,
        cwd,
      },
      annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false },
    },
    // No force option: a forced rollback discards edits that no backup holds.
    ({ item, cwd: dir }) => guarded(async () => fromCli(await runCliWrite(["rollback", item], await resolveProjectRoot(dir))))
  );

  server.registerTool(
    "nativra_audit",
    {
      title: "Audit project health",
      description:
        "Scan the project for Nativra adoption, token hygiene (hardcoded hex colors) and mobile accessibility coverage (interactive elements, dynamic type). Returns a 0-100 score with letter grade and a bounded list of findings. Read-only by default; set fix to also migrate legacy <TouchableOpacity>/<TouchableHighlight> to <Pressable> (files are backed up; `nativra_rollback` on \"audit-fix\" undoes it), and list the files it changed and those it skipped with the reason.",
      inputSchema: {
        fix: z.boolean().optional().describe("Also run the auto-fix for legacy <Touchable*> tags. Only when the user asked."),
        minScore: z.number().int().min(0).max(100).optional().describe("Exit the CLI non-zero when the score is below this (surfaces as an error result)."),
        cwd,
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    },
    ({ fix, minScore, cwd: dir }) =>
      guarded(async () => {
        const args = ["audit", "--json"];
        if (fix) args.push("--fix", "--yes");
        if (minScore !== undefined) args.push("--min-score", String(minScore));
        // audit exits 1 when the score is below minScore: that is a result, not a failure.
        return fromJson(await (fix ? runCliWrite : runCli)(args, await resolveProjectRoot(dir), 600_000), { findingsExit1: minScore !== undefined });
      })
  );

  return server;
}
