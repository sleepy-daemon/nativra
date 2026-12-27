import type { Command } from "commander";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import chalk from "chalk";
import { assertSafeWriteTarget, backupDirFor, BACKUP_ID_REGEX, BACKUP_SNAPSHOT_REGEX, type BackupManifest } from "../install.js";
import { printable } from "./shared.js";

interface BackupSummary {
  id: string;
  createdAt: string | null;
  /** Item version the snapshot restores, when the item was tracked */
  version: string | null;
  /** Files it puts back, and files it deletes because the operation created them */
  restores: string[];
  removes: string[];
  /** The manifest can't be read, so rollback would fail */
  unreadable?: true;
}

async function readSnapshot(id: string, dir: string): Promise<BackupSummary> {
  try {
    const m = JSON.parse(await readFile(join(dir, "manifest.json"), "utf8")) as BackupManifest;
    const paths = (state: string) => m.files.filter((f) => f.stateBefore === state).map((f) => String(f.projectRelativePath));
    return { id, createdAt: m.createdAt ?? null, version: m.lockEntry?.version ?? null, restores: paths("present"), removes: paths("absent") };
  } catch {
    return { id, createdAt: null, version: null, restores: [], removes: [], unreadable: true };
  }
}

/** Every snapshot under .nativra/backups, grouped by id, in the order `rollback <id>` consumes them (newest first). */
async function listBackups(cwd: string, only?: string): Promise<BackupSummary[]> {
  const root = join(cwd, ".nativra", "backups");
  await assertSafeWriteTarget(cwd, root);
  const ids = (await readdir(root).catch(() => [] as string[])).filter((id) => BACKUP_ID_REGEX.test(id) && (!only || id === only)).sort();
  const result: BackupSummary[] = [];
  for (const id of ids) {
    const dir = backupDirFor(cwd, id);
    await assertSafeWriteTarget(cwd, dir);
    const entries = await readdir(dir).catch(() => [] as string[]);
    for (const snapshot of entries.filter((e) => BACKUP_SNAPSHOT_REGEX.test(e)).sort().reverse()) {
      result.push(await readSnapshot(id, join(dir, snapshot)));
    }
    // pre-0.3 layout: one manifest directly in the item's folder
    if (entries.includes("manifest.json")) result.push(await readSnapshot(id, dir));
  }
  return result;
}

export function registerBackupsCommand(program: Command) {
  const backups = program.command("backups").description("Inspect the backups `rollback` restores from");

  backups
    .command("list [id]")
    .description("List backups, newest first: the first one of an id is what `rollback <id>` restores next")
    .option("--cwd <dir>", "Project root directory", process.cwd())
    .option("--json", "Print the backups as JSON")
    .action(async (id: string | undefined, options: { cwd: string; json?: boolean }) => {
      const list = await listBackups(options.cwd, id);
      if (options.json) {
        console.log(JSON.stringify(list, null, 2));
        return;
      }
      if (list.length === 0) {
        console.log(chalk.yellow(`\nNo backups${id ? ` of "${printable(id)}"` : ""}.\n`));
        return;
      }
      let previous = "";
      for (const b of list) {
        if (b.id !== previous) console.log(`\n  ${chalk.cyan(b.id)}`);
        const next = b.id !== previous ? chalk.green(" ← next rollback") : "";
        previous = b.id;
        if (b.unreadable) {
          console.log(`    ${chalk.red("unreadable manifest")}${next}`);
          continue;
        }
        console.log(`    ${printable(b.createdAt)}${b.version ? chalk.gray(` v${printable(b.version)}`) : ""}${next}`);
        for (const f of b.restores) console.log(chalk.gray(`      restores ${printable(f)}`));
        for (const f of b.removes) console.log(chalk.gray(`      removes  ${printable(f)}`));
      }
      console.log();
    });
}
