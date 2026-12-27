import type { Command } from "commander";
import chalk from "chalk";
import { createClient } from "../client.js";
import { loadConfigOrDefault } from "../config.js";
import { listAllItems, printable } from "./shared.js";

/** `--docs` fetches one item per match, so a vague query must not pull the whole registry. */
export const MAX_DOCS_HITS = 10;

export function registerSearchCommand(program: Command) {
  program
    .command("search <query>")
    .description("Search every configured registry by id, name, description or tag")
    .option("--cwd <dir>", "Project root directory", process.cwd())
    .option("--registry <url>", "Override registry location")
    .option("--json", "Print the matches as JSON")
    .option("--docs", `With --json: include the Markdown docs of the first ${MAX_DOCS_HITS} matches`)
    .action(async (query: string, options: { cwd: string; registry?: string; json?: boolean; docs?: boolean }) => {
      const config = await loadConfigOrDefault(options.cwd).catch((err) => {
        console.error(chalk.red(`\n✗ ${(err as Error).message}\n`));
        process.exit(1);
      });
      const client = createClient(config, options.registry, options.cwd);
      const items = await listAllItems(client);
      const q = query.toLowerCase();
      const hits = items.filter((i) =>
        [i.id, i.name, i.description, ...(i.tags ?? [])].some((s) => s.toLowerCase().includes(q))
      );
      if (options.json) {
        if (options.docs) {
          if (hits.length > MAX_DOCS_HITS) {
            console.error(chalk.yellow(`  ⚠ ${hits.length} matches: docs are included for the first ${MAX_DOCS_HITS} only. Narrow the search, or use: nativra info <id> --json --docs`));
          }
          // Hydrate the first matches with its full item's docs so an agent / CI pipeline can read
          // usage without a second round-trip per hit. Fetch failures become null docs so one
          // broken item doesn't fail the whole search.
          const hydrated = await Promise.all(
            hits.map(async (hit, index) => {
              if (index >= MAX_DOCS_HITS) return hit;
              try {
                const full = await client.getItem(hit.id, hit.registry);
                return { ...hit, docs: full.docs ?? null };
              } catch {
                return { ...hit, docs: null };
              }
            })
          );
          console.log(JSON.stringify(hydrated, null, 2));
          return;
        }
        console.log(JSON.stringify(hits, null, 2));
        return;
      }
      if (hits.length === 0) {
        console.log(chalk.yellow(`\nNo results for "${printable(query)}".\n`));
        return;
      }
      console.log();
      for (const i of hits) {
        // Stable is the norm; anything else is worth seeing before installing.
        const badge = i.status && i.status !== "stable" ? `${(i.status === "deprecated" ? chalk.red : chalk.yellow)(`[${printable(i.status)}]`)} ` : "";
        console.log(`  ${chalk.cyan(printable(i.ref).padEnd(24))} ${badge}${chalk.gray(`[${printable(i.type)}]`)} ${printable(i.description)}`);
      }
      console.log();
    });
}
