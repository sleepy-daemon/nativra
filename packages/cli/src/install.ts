import { access, lstat, mkdir, readFile, readdir, writeFile, rename, rm } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import type { RegistryItem, SourceFile } from "@nativra/registry-schema";
import { sha256 } from "@nativra/utils";
import type { NativraConfig } from "./config.js";
import { filesForTarget, siblingImportMap, transformFileImports } from "./transform.js";

/**
 * Line endings never count as an edit. Git for Windows checks files out with CRLF by default
 * (core.autocrlf), so a file Nativra wrote with LF comes back as CRLF after a commit and checkout.
 * Every hash recorded in the lockfile and every "is this file changed?" check goes through these.
 */
export function normalizeEol(text: string): string {
  return text.replace(/\r\n/g, "\n");
}

/** The lockfile hash of a file's content: SHA-256 of the text with LF line endings. */
export function contentHash(text: string): string {
  return sha256(normalizeEol(text));
}

/** Same text apart from line endings. */
export function sameContent(a: string, b: string): boolean {
  return a === b || normalizeEol(a) === normalizeEol(b);
}

/** True when `child` is strictly inside `parent` (both absolute). Also correct when `parent` is a filesystem root. */
export function isStrictlyInside(parent: string, child: string): boolean {
  const rel = relative(parent, child);
  return rel !== "" && !isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${sep}`);
}

/**
 * Ensures targetPath resolves strictly inside rootDir (at least one level below rootDir).
 */
export function assertChildOfRoot(rootDir: string, targetPath: string, label = "path"): string {
  const normalizedRoot = resolve(rootDir);
  const resolvedTarget = resolve(normalizedRoot, targetPath);
  if (!isStrictlyInside(normalizedRoot, resolvedTarget)) {
    throw new Error(`Unsafe ${label} rejected (escapes project root): "${targetPath}"`);
  }
  return resolvedTarget;
}

export function toLockKey(cwd: string, filePath: string): string {
  const safeAbs = assertChildOfRoot(cwd, filePath, "lockfile path");
  return relative(resolve(cwd), safeAbs).replace(/\\/g, "/");
}

export function resolveLockFilePath(cwd: string, fileKey: string): string {
  if (!fileKey || typeof fileKey !== "string" || fileKey.includes("\0")) {
    throw new Error(`Invalid lockfile path entry: "${String(fileKey)}"`);
  }
  return assertChildOfRoot(cwd, fileKey, "tracked lockfile path");
}

export async function assertNotSymlink(filePath: string): Promise<void> {
  try {
    const stat = await lstat(filePath);
    if (stat.isSymbolicLink()) {
      throw new Error(`Refusing to operate on symbolic link: "${filePath}"`);
    }
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return;
    throw err;
  }
}

/**
 * Refuses to write through a symlink: neither the target file nor any directory between the
 * project root and it may be a symbolic link, so a write can never land outside the project.
 */
export async function assertSafeWriteTarget(cwd: string, targetPath: string): Promise<string> {
  const root = resolve(cwd);
  const abs = assertChildOfRoot(root, targetPath, "write target");
  let current = root;
  for (const segment of relative(root, abs).split(sep)) {
    current = join(current, segment);
    await assertNotSymlink(current);
  }
  return abs;
}

export function resolveDestDir(cwd: string, item: RegistryItem, config: NativraConfig): string {
  let rawDir: string;
  switch (item.type) {
    case "hook":
      rawDir = join(cwd, config.hooksDir);
      break;
    case "utility": {
      const uDir = config.utilsDir.replace(/\.(ts|js|tsx)$/, "");
      rawDir = join(cwd, uDir);
      break;
    }
    case "theme":
    case "style":
      rawDir = join(cwd, config.themesDir);
      break;
    case "block":
      rawDir = join(cwd, config.blocksDir ?? config.componentsDir);
      break;
    default:
      rawDir = join(cwd, config.componentsDir);
      break;
  }
  return assertChildOfRoot(cwd, rawDir, "destination directory");
}

export { filesForTarget };

/**
 * Sibling imports (`./Card`) from `item` to files of `related` items that get installed in a
 * different directory, mapped to the alias that reaches them.
 */
export function crossDirectoryImports(
  cwd: string,
  item: RegistryItem,
  related: RegistryItem[],
  config: NativraConfig
): Record<string, string> {
  return siblingImportMap(item, related, config, (i) => resolveDestDir(cwd, i, config));
}

/** Absolute destination -> registry hash of the source, for recordLockEntry's `upstream`. */
export function upstreamHashes(cwd: string, item: RegistryItem, config: NativraConfig): Record<string, string> {
  const map: Record<string, string> = {};
  for (const file of filesForTarget(item, config)) {
    if (file.hash) map[destPathFor(cwd, item, file, config)] = file.hash;
  }
  return map;
}

/** The exact content Nativra writes for `file`: registry source with imports rewritten. */
export function renderFile(
  cwd: string,
  item: RegistryItem,
  file: SourceFile,
  related: RegistryItem[],
  config: NativraConfig
): string {
  return transformFileImports(file.content ?? "", config, crossDirectoryImports(cwd, item, related, config));
}

export function destPathFor(cwd: string, item: RegistryItem, file: SourceFile, config: NativraConfig): string {
  const destDir = resolveDestDir(cwd, item, config);
  const fileName = file.path.split(/[/\\]/).pop() ?? file.path;
  if (!fileName || fileName === "." || fileName === "..") {
    throw new Error(`Unsafe file name in registry item: ${file.path}`);
  }
  const target = resolve(destDir, fileName);

  // Security containment check (Plan Section 2.6): both inside destDir and inside cwd
  if (!isStrictlyInside(resolve(destDir), target)) {
    throw new Error(`Unsafe destination path resolved for ${file.path}`);
  }
  return assertChildOfRoot(cwd, target, "destination file path");
}

/**
 * Where an installed item's files are: normally `destPathFor` each one. `theme add --as` saves a
 * theme under another name, and theme.ts then belongs to a different theme, so a theme's file is
 * looked for at the paths its lock entry tracks.
 */
export function installedFiles(
  cwd: string,
  item: RegistryItem,
  entry: LockEntry | undefined,
  config: NativraConfig
): Array<{ file: SourceFile; dest: string }> {
  const shipped = filesForTarget(item, config).map((file) => ({ file, dest: destPathFor(cwd, item, file, config) }));
  const [only] = shipped;
  if (item.type !== "theme" || !entry || !only || shipped.length > 1) return shipped;
  const tracked: Array<{ file: SourceFile; dest: string }> = [];
  for (const key of Object.keys(entry.files)) {
    try {
      tracked.push({ file: only.file, dest: resolveLockFilePath(cwd, key) });
    } catch {
      // an unsafe entry is never touched; `remove` reports it
    }
  }
  return tracked;
}

export async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Lock file: records hashes of installed files so `update` can detect local edits
// ---------------------------------------------------------------------------

export const LOCK_FILENAME = "nativra.lock.json";

export interface LockEntry {
  version: string;
  /** project-relative path -> sha256 of the content Nativra wrote */
  files: Record<string, string>;
  /** Registry item ids this item depends on (recorded since 0.3; absent in older lockfiles) */
  dependencies?: string[];
  /** Item type (recorded since 0.3; absent in older lockfiles) */
  type?: RegistryItem["type"];
  /** Registry the item came from, when it isn't "default" */
  registry?: string;
  /**
   * project-relative path -> the registry's SHA-256 of the source file, so `update` can tell
   * when a registry changes a file without bumping the item's version.
   */
  upstream?: Record<string, string>;
}

export interface LockRecordMeta {
  /** Registry the item came from (default: "default") */
  registry?: string | undefined;
  /** absolute destination path -> registry SHA-256 of the source written there */
  upstream?: Record<string, string> | undefined;
  /**
   * Some of the item's files still hold what was installed before (edited, or skipped), so the
   * recorded version stays and `list --outdated` keeps reporting the update.
   */
  incomplete?: boolean | undefined;
}

export interface LockFile {
  items: Record<string, LockEntry>;
}

/** The installed item (other than `except`) whose lock entry tracks this project-relative file. */
export function lockOwnerOf(lock: LockFile, key: string, except?: string): string | undefined {
  return Object.entries(lock.items).find(([id, entry]) => id !== except && key in entry.files)?.[0];
}

/** Ids of installed items whose recorded dependencies include `id`. */
export function findDependents(lock: LockFile, id: string): string[] {
  return Object.entries(lock.items)
    .filter(([otherId, entry]) => otherId !== id && entry.dependencies?.includes(id))
    .map(([otherId]) => otherId);
}

/**
 * Why `resolved` can't be installed alongside what's in the lockfile, if it can't. The lockfile,
 * backups and rollback are keyed by item id alone, so one id from two registries would overwrite
 * each other's tracking: refuse an id that already comes from another registry, either installed
 * or elsewhere in the same set.
 */
export function registryClash(
  resolved: ReadonlyArray<{ item: RegistryItem; registry: string }>,
  lock: LockFile
): string | undefined {
  const seen = new Map<string, string>();
  for (const { item, registry } of resolved) {
    const installed = lock.items[item.id];
    const installedFrom = installed ? (installed.registry ?? "default") : undefined;
    const other = seen.get(item.id) ?? installedFrom;
    if (other !== undefined && other !== registry) {
      return (
        `"${item.id}" from registry "${registry}" clashes with "${item.id}" from registry "${other}"` +
        (installedFrom === other ? `, which is installed. Remove it first: nativra remove ${item.id}` : ".")
      );
    }
    seen.set(item.id, registry);
  }
  return undefined;
}

/**
 * Records freshly written file hashes for an item and refreshes its version/dependencies.
 * Legacy absolute-path keys are migrated to project-relative keys.
 */
export function recordLockEntry(
  lock: LockFile,
  cwd: string,
  item: RegistryItem,
  writtenFiles: Record<string, string>,
  meta: LockRecordMeta = {}
): void {
  const entry: LockEntry = lock.items[item.id] ?? { version: item.version, files: {} };
  for (const [absPath, hash] of Object.entries(writtenFiles)) {
    const key = toLockKey(cwd, absPath);
    // A file belongs to whichever item wrote it last (e.g. one theme replacing another's theme.ts);
    // otherwise `remove` of the old owner would delete the new owner's file.
    for (const [otherId, other] of Object.entries(lock.items)) {
      if (otherId === item.id || !(key in other.files || absPath in other.files)) continue;
      delete other.files[key];
      delete other.files[absPath];
      if (other.upstream) delete other.upstream[key];
      if (Object.keys(other.files).length === 0) delete lock.items[otherId];
    }
    delete entry.files[absPath];
    entry.files[key] = hash;
    const upstream = meta.upstream?.[absPath];
    if (upstream) (entry.upstream ??= {})[key] = upstream.toLowerCase();
  }
  if (Object.keys(entry.files).length === 0) return;
  if (!meta.incomplete) entry.version = item.version;
  entry.type = item.type;
  if (meta.registry && meta.registry !== "default") entry.registry = meta.registry;
  else delete entry.registry;
  // A file that was not replaced may still import what the old version depended on.
  const kept = meta.incomplete ? (entry.dependencies ?? []) : [];
  const deps = [...new Set([...kept, ...(item.registryDependencies ?? []).map((d) => d.id)])];
  if (deps.length > 0) entry.dependencies = deps;
  else delete entry.dependencies;
  lock.items[item.id] = entry;
}

/**
 * Reads nativra.lock.json. A missing file is an empty lock; an unreadable one (for example with
 * git merge-conflict markers) is an error, because writing over it would lose every recorded hash.
 */
export async function readLock(cwd: string): Promise<LockFile> {
  const path = join(cwd, LOCK_FILENAME);
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return emptyLock();
    throw err;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `${LOCK_FILENAME} is not valid JSON (${(err as Error).message}). Resolve merge conflicts or restore it from git; ` +
        `Nativra will not overwrite it.`
    );
  }
  const items = (parsed as { items?: unknown } | null)?.items;
  if (!items || typeof items !== "object" || Array.isArray(items)) {
    throw new Error(`${LOCK_FILENAME} has no "items" object. Restore it from git; Nativra will not overwrite it.`);
  }
  for (const [id, entry] of Object.entries(items as Record<string, unknown>)) {
    const files = (entry as { files?: unknown } | null)?.files;
    const valid =
      typeof (entry as { version?: unknown } | null)?.version === "string" &&
      !!files &&
      typeof files === "object" &&
      !Array.isArray(files) &&
      Object.values(files).every((hash) => typeof hash === "string");
    if (!valid) {
      throw new Error(
        `${LOCK_FILENAME} entry "${id}" is malformed (needs a "version" string and a "files" map of hashes). ` +
          `Restore it from git; Nativra will not overwrite it.`
      );
    }
  }
  // Null prototype: ids such as "constructor" or "toString" must not find Object.prototype members.
  return { items: Object.assign(Object.create(null) as Record<string, LockEntry>, items) };
}

/** A lockfile with no items. Its `items` has no prototype, like the one readLock returns. */
export function emptyLock(): LockFile {
  return { items: Object.create(null) as Record<string, LockEntry> };
}

/** Atomic lockfile writer using temporary file and atomic rename (Plan Section 3.6) */
export async function writeLock(cwd: string, lock: LockFile): Promise<void> {
  const targetPath = await assertSafeWriteTarget(cwd, LOCK_FILENAME);
  // Random suffix so two concurrent writers in the same millisecond don't pick the same tmp path
  // and clobber each other's partial content.
  const tmpName = `.${LOCK_FILENAME}.${Date.now()}.${randomBytes(6).toString("hex")}.tmp`;
  const tmpPath = await assertSafeWriteTarget(cwd, tmpName);
  await writeFile(tmpPath, JSON.stringify(lock, null, 2), "utf8");
  try {
    await rename(tmpPath, targetPath);
  } catch (err) {
    // Fallback on environments where atomic rename is locked; surface the original error so the
    // loss of atomicity is traceable.
    console.error(
      `⚠ Atomic rename of ${LOCK_FILENAME} failed (${(err as Error).message}); falling back to non-atomic write.`
    );
    await writeFile(targetPath, JSON.stringify(lock, null, 2), "utf8");
    await rm(tmpPath, { force: true }).catch(() => {});
  }
}

export async function writeInstalledFile(destPath: string, content: string): Promise<string> {
  await mkdir(dirname(destPath), { recursive: true });
  await writeFile(destPath, content, "utf8");
  return contentHash(content);
}

// ---------------------------------------------------------------------------
// Versioned Backup Manifest & Management (Plan Section 2.3 & 2.4)
// ---------------------------------------------------------------------------

export interface BackupFileEntry {
  projectRelativePath: string;
  backupFileName?: string;
  stateBefore: "present" | "absent";
  sha256?: string;
  /**
   * Hash (contentHash) of what the operation wrote, for files no lock entry tracks (nativra.json).
   * Lets rollback tell whether the file was edited after the operation.
   */
  hashAfter?: string;
}

export interface BackupManifest {
  schemaVersion: 1;
  backupId: string;
  componentId: string;
  createdAt: string;
  files: BackupFileEntry[];
  /** The item's lockfile entry before the operation, so rollback can restore tracking (e.g. after remove). */
  lockEntry?: LockEntry;
}

export const BACKUP_ID_REGEX = /^[a-z][a-z0-9-]*$/;
export const BACKUP_SNAPSHOT_REGEX = /^\d{13}-[a-z0-9]{6}$/;

/** Root directory holding every backup snapshot for one component. */
export function backupDirFor(cwd: string, componentId: string): string {
  if (!BACKUP_ID_REGEX.test(componentId)) {
    throw new Error(`Invalid component ID for backup: "${componentId}"`);
  }
  const backupsRoot = join(cwd, ".nativra", "backups");
  return assertChildOfRoot(backupsRoot, join(backupsRoot, componentId), "backup directory");
}

/**
 * Snapshots every file in `filesToModify` into a fresh, timestamped directory
 * (`.nativra/backups/<id>/<snapshot>/`) with one manifest covering all of them,
 * so multi-file operations can be rolled back as a unit and older snapshots survive.
 */
export async function createBackup(
  cwd: string,
  componentId: string,
  filesToModify: Array<{ destPath: string; exists: boolean; contentAfter?: string; contentBefore?: string }>,
  lockEntry?: LockEntry,
  /**
   * Keep at most this many snapshots under `.nativra/backups/<componentId>/` after writing;
   * older ones (by timestamp-prefixed name) are removed. Undefined or 0 disables pruning.
   * Callers read it from `NativraConfig.maxBackupsPerItem`.
   */
  maxSnapshots?: number
): Promise<string> {
  const componentDir = backupDirFor(cwd, componentId);
  const snapshot = `${Date.now()}-${Math.random().toString(36).slice(2, 8).padEnd(6, "0")}`;
  // `.nativra/` sits in the project, so a symlink there could send backups anywhere.
  const backupDir = await assertSafeWriteTarget(cwd, join(componentDir, snapshot));
  await mkdir(backupDir, { recursive: true });

  // Snapshots are all-or-nothing: if any backup write or the manifest write fails partway
  // through, delete the half-written snapshot dir so the next `rollback` doesn't try to consume
  // it as the most-recent one and crash on a missing manifest.
  try {
    const entries: BackupFileEntry[] = [];
    for (const [index, { destPath, exists, contentAfter, contentBefore }] of filesToModify.entries()) {
      const relPath = toLockKey(cwd, destPath);
      const after = contentAfter !== undefined ? { hashAfter: contentHash(contentAfter) } : {};
      if (!exists) {
        entries.push({ projectRelativePath: relPath, stateBefore: "absent", ...after });
        continue;
      }

      // Prefer pre-read content: callers that already read the file (audit --fix) can hand it in,
      // so the backup bytes and the hash the caller recorded come from the exact same read.
      const localContent = contentBefore ?? (await readFile(destPath, "utf8"));
      const baseName = destPath.split(/[/\\]/).pop() ?? "file";
      const backupFileName = `${index}-${baseName}.bak`;
      await writeFile(join(backupDir, backupFileName), localContent, "utf8");
      entries.push({
        projectRelativePath: relPath,
        backupFileName,
        stateBefore: "present",
        sha256: sha256(localContent),
        ...after,
      });
    }

    const manifest: BackupManifest = {
      schemaVersion: 1,
      backupId: `${componentId}/${snapshot}`,
      componentId,
      createdAt: new Date().toISOString(),
      files: entries,
      ...(lockEntry ? { lockEntry } : {}),
    };
    await writeFile(join(backupDir, "manifest.json"), JSON.stringify(manifest, null, 2), "utf8");
    // Prune oldest snapshots AFTER the manifest lands so a crash mid-prune never removes the
    // snapshot we just created. Failures here must not fail the backup itself — a stale extra
    // snapshot on disk is strictly less bad than a caller that thinks the backup didn't work.
    if (maxSnapshots && maxSnapshots > 0) {
      const removed = await pruneBackupsForItem(cwd, componentId, maxSnapshots).catch(() => 0);
      // stderr, so it never mixes with --json output.
      if (removed > 0) {
        console.error(`  • Removed ${removed} old backup(s) of "${componentId}"; the newest ${maxSnapshots} are kept (maxBackupsPerItem in nativra.json).`);
      }
    }
    return manifest.backupId;
  } catch (err) {
    await rm(backupDir, { recursive: true, force: true }).catch(() => undefined);
    throw err;
  }
}

/**
 * Removes snapshot directories under `.nativra/backups/<componentId>/` beyond the newest `keep`
 * (names are timestamp-prefixed, so lexical sort = chronological). Only directories that match
 * `BACKUP_SNAPSHOT_REGEX` are touched; the pre-0.3 flat layout (manifest.json directly in the
 * component dir) is ignored. No-ops when the component has no backup dir or fewer than `keep`.
 * Returns how many it removed.
 */
export async function pruneBackupsForItem(cwd: string, componentId: string, keep: number): Promise<number> {
  if (keep <= 0) return 0;
  const componentDir = backupDirFor(cwd, componentId);
  await assertSafeWriteTarget(cwd, componentDir);
  let entries: string[];
  try {
    entries = await readdir(componentDir);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return 0;
    throw err;
  }
  const snapshots = entries.filter((e) => BACKUP_SNAPSHOT_REGEX.test(e)).sort();
  if (snapshots.length <= keep) return 0;
  const toRemove = snapshots.slice(0, snapshots.length - keep);
  for (const snapshot of toRemove) {
    const snapshotDir = assertChildOfRoot(componentDir, join(componentDir, snapshot), "backup snapshot");
    await rm(snapshotDir, { recursive: true, force: true });
  }
  return toRemove.length;
}

/**
 * Deletes one snapshot made by createBackup (its `backupId`, "<component>/<snapshot>"), for an
 * operation that was undone before it changed anything, so rollback doesn't consume a no-op.
 */
export async function discardBackup(cwd: string, backupId: string): Promise<void> {
  const [componentId, snapshot, ...rest] = backupId.split("/");
  if (!componentId || !snapshot || rest.length > 0 || !BACKUP_SNAPSHOT_REGEX.test(snapshot)) {
    throw new Error(`Invalid backup id: "${backupId}"`);
  }
  const componentDir = backupDirFor(cwd, componentId);
  const snapshotDir = assertChildOfRoot(componentDir, join(componentDir, snapshot), "backup snapshot");
  // Walk every segment, not just the leaf: `.nativra/` or `.nativra/backups/` could be swapped for
  // a symlink after the snapshot was created, and rm follows symlinks in intermediate dirs.
  await assertSafeWriteTarget(cwd, snapshotDir);
  await rm(snapshotDir, { recursive: true, force: true });
}

/**
 * Returns the newest backup snapshot directory for a component, or null.
 * Also recognises the pre-0.3 layout where `manifest.json` sat directly in the component dir.
 */
export async function findLatestBackup(cwd: string, componentId: string): Promise<string | null> {
  // Rollback deletes the snapshot it restores, so it must never follow a symlink out of the project.
  const componentDir = backupDirFor(cwd, componentId);
  await assertSafeWriteTarget(cwd, componentDir);
  let entries: string[];
  try {
    entries = await readdir(componentDir);
  } catch {
    return null;
  }
  const snapshots = entries.filter((e) => BACKUP_SNAPSHOT_REGEX.test(e)).sort();
  const latest = snapshots[snapshots.length - 1];
  if (latest) return join(componentDir, latest);
  return entries.includes("manifest.json") ? componentDir : null;
}

// ---------------------------------------------------------------------------
// Transactional Installation Execution (Plan Section 2.1)
// ---------------------------------------------------------------------------

export interface PlannedInstallFile {
  componentId: string;
  destPath: string;
  content: string;
  action: "create" | "overwrite" | "skip";
}

/** An install failed and some files couldn't be put back; any backup of them must be kept. */
export class PartialRollbackError extends Error {
  constructor(
    cause: string,
    readonly unrestored: string[]
  ) {
    super(`Installation failed (${cause}) and these files could not be restored: ${unrestored.join(", ")}`);
    this.name = "PartialRollbackError";
  }
}

export async function executeInstallTransaction(
  cwd: string,
  plan: PlannedInstallFile[]
): Promise<{ installedPaths: string[]; writtenFiles: Record<string, string> }> {
  const writtenFiles: Record<string, string> = {};
  const previousState: Array<{ destPath: string; existed: boolean; originalContent?: string }> = [];

  const activePlan = plan.filter((p) => p.action !== "skip");

  // Step 0a: refuse a plan that writes the same destination twice. The second write would
  // silently clobber the first, and `writtenFiles` would record only the last hash — the
  // lockfile would then disagree with the content the first component intended to install.
  const seenDest = new Set<string>();
  for (const item of activePlan) {
    if (seenDest.has(item.destPath)) {
      throw new Error(
        `Install plan writes "${item.destPath}" more than once (last owner: "${item.componentId}"). ` +
          `Refusing to clobber the earlier write; fix the registry so no two items share this file.`
      );
    }
    seenDest.add(item.destPath);
  }

  // Step 0b: refuse symlinked targets before anything is written
  for (const item of activePlan) await assertSafeWriteTarget(cwd, item.destPath);

  // Step 1: Snapshot previous states of files being changed
  for (const item of activePlan) {
    const existed = await fileExists(item.destPath);
    if (existed) {
      const orig = await readFile(item.destPath, "utf8");
      previousState.push({ destPath: item.destPath, existed: true, originalContent: orig });
    } else {
      previousState.push({ destPath: item.destPath, existed: false });
    }
  }

  // Step 2: Attempt writes
  const modifiedPaths: string[] = [];
  try {
    for (const item of activePlan) {
      const hash = await writeInstalledFile(item.destPath, item.content);
      writtenFiles[item.destPath] = hash;
      modifiedPaths.push(item.destPath);
    }
    return { installedPaths: modifiedPaths, writtenFiles };
  } catch (err) {
    // Step 3: Roll back every change; keep going past individual failures so one bad restore
    // doesn't leave the rest of the files modified.
    const unrestored: string[] = [];
    for (const prev of previousState) {
      try {
        if (prev.existed && prev.originalContent !== undefined) {
          await writeFile(prev.destPath, prev.originalContent, "utf8");
        } else {
          await rm(prev.destPath, { force: true });
        }
      } catch {
        unrestored.push(prev.destPath);
      }
    }
    if (unrestored.length > 0) {
      throw new PartialRollbackError((err as Error).message, unrestored);
    }
    throw new Error(
      `Installation failed and project changes were safely rolled back: ${(err as Error).message}`
    );
  }
}


