import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const CLI = resolve(__dirname, "../dist/cli.js");
const REGISTRY = resolve(__dirname, "../../../dist/registry");

/**
 * These tests share one project and run in order (`init` first, then add, update, remove…), so
 * `vitest -t "<name>"` can't run one alone. Self-contained cases belong in regressions.test.ts,
 * where each test builds its own project.
 */
let cwd: string;
const run = (...args: string[]) =>
  execFileSync("node", [CLI, ...args, "--cwd", cwd], { encoding: "utf8" });
const runReg = (...args: string[]) => run(...args, "--registry", REGISTRY);

beforeAll(() => {
  if (!existsSync(CLI) || !existsSync(join(REGISTRY, "registry.json"))) {
    throw new Error("Run `pnpm build` and `node scripts/build-registry.mjs` before the CLI tests.");
  }
  cwd = mkdtempSync(join(tmpdir(), "nativra-e2e-"));
  writeFileSync(join(cwd, "package.json"), JSON.stringify({ name: "t", dependencies: { expo: "~52.0.0", "react-native": "0.76.0", nativewind: "4" } }));
  writeFileSync(join(cwd, "app.json"), "{}");
});

afterAll(() => rmSync(cwd, { recursive: true, force: true }));

describe("nativra CLI (local registry)", () => {
  it("init --yes writes nativra.json", () => {
    run("init", "--yes");
    expect(JSON.parse(readFileSync(join(cwd, "nativra.json"), "utf8")).stylingTarget).toBe("nativewind");
  });

  it("list and search find items", () => {
    expect(runReg("list")).toContain("button");
    expect(runReg("search", "badge")).toContain("badge");
  });

  it("search --json --docs inlines each match's Markdown docs", () => {
    const out = runReg("search", "button", "--json", "--docs");
    const start = out.search(/\[/);
    const hits = JSON.parse(out.slice(start)) as Array<{ id: string; docs: string | null }>;
    const button = hits.find((h) => h.id === "button");
    expect(button).toBeDefined();
    expect(typeof button!.docs === "string" && button!.docs.length > 0).toBe(true);
  });

  it("add installs the NativeWind file and records a lock entry", () => {
    runReg("add", "button", "--yes");
    const file = join(cwd, "components/ui/Button.tsx");
    expect(readFileSync(file, "utf8")).toContain("className");
    expect(JSON.parse(readFileSync(join(cwd, "nativra.lock.json"), "utf8")).items.button).toBeDefined();
  });

  it("add never silently overwrites existing files with --yes", () => {
    const file = join(cwd, "components/ui/Button.tsx");
    writeFileSync(file, "// mine");
    runReg("add", "button", "--yes");
    expect(readFileSync(file, "utf8")).toBe("// mine");
  });

  it("add aborts when --on-conflict error is set and file exists", () => {
    expect(() => runReg("add", "button", "--yes", "--on-conflict", "error")).toThrow();
  });

  it("add overwrites existing files when --overwrite is set", () => {
    const file = join(cwd, "components/ui/Button.tsx");
    writeFileSync(file, "// mine");
    runReg("add", "button", "--yes", "--overwrite");
    expect(readFileSync(file, "utf8")).toContain("className");
  });

  it("update skips locally modified files, --force overwrites", () => {
    const file = join(cwd, "components/ui/Button.tsx");
    writeFileSync(file, "// mine");
    // The registry hasn't changed since install, so the edit is reported but nothing is pending.
    expect(runReg("update", "button")).toContain("your edits; no registry changes");
    expect(readFileSync(file, "utf8")).toBe("// mine");
    runReg("update", "button", "--force");
    expect(readFileSync(file, "utf8")).toContain("className");
  });

  it("add empty-state resolves and installs dependencies", () => {
    runReg("add", "empty-state", "--yes");
    expect(existsSync(join(cwd, "components/ui/EmptyState.tsx"))).toBe(true);
    expect(existsSync(join(cwd, "components/ui/Card.tsx"))).toBe(true);
    expect(existsSync(join(cwd, "components/ui/Text.tsx"))).toBe(true);
  });

  it("add multiple items simultaneously", () => {
    runReg("add", "input", "badge", "--yes");
    expect(existsSync(join(cwd, "components/ui/Input.tsx"))).toBe(true);
    expect(existsSync(join(cwd, "components/ui/Badge.tsx"))).toBe(true);
  });

  it("add full template flow", () => {
    runReg("add", "auth-flow", "--yes");
    expect(existsSync(join(cwd, "components/ui/AuthFlow.tsx"))).toBe(true);
  });

  it("add enterprise Metronic block (transaction-row)", () => {
    runReg("add", "transaction-row", "--yes");
    expect(existsSync(join(cwd, "components/ui/TransactionRow.tsx"))).toBe(true);
  });

  it("add segmented-control", () => {
    runReg("add", "segmented-control", "--yes");
    expect(existsSync(join(cwd, "components/ui/SegmentedControl.tsx"))).toBe(true);
  });

  it("add Metronic-grade chat-flow template and payment-method-card block", () => {
    runReg("add", "chat-flow", "payment-method-card", "rating-stars", "--yes");
    expect(existsSync(join(cwd, "components/ui/ChatFlow.tsx"))).toBe(true);
    expect(existsSync(join(cwd, "components/ui/PaymentMethodCard.tsx"))).toBe(true);
    expect(existsSync(join(cwd, "components/ui/RatingStars.tsx"))).toBe(true);
  });

  it("diff command inspects differences against upstream registry", () => {
    const file = join(cwd, "components/ui/Button.tsx");
    writeFileSync(file, "// custom diff change");
    const out = runReg("diff", "button");
    expect(out).toContain("Button.tsx");
  });

  it("rollback refuses to discard edits made after the update, and restores with --force", () => {
    // The diff test above edited Button.tsx after the last update; rollback would lose that.
    expect(() => run("rollback", "button")).toThrow(/changed after/);
    expect(run("rollback", "button", "--force")).toMatch(/backup/i);
  });

  it("rollback walks back through successive backups and refreshes the lock", () => {
    const file = join(cwd, "components/ui/Button.tsx");
    writeFileSync(file, "// v1");
    runReg("update", "button", "--force");
    writeFileSync(file, "// v2");
    runReg("update", "button", "--force");

    run("rollback", "button");
    expect(readFileSync(file, "utf8")).toBe("// v2");
    // The restored file is now the tracked baseline, so update no longer sees local changes
    expect(runReg("update", "button")).not.toContain("local changes");

    run("rollback", "button"); // undo that update
    run("rollback", "button");
    expect(readFileSync(file, "utf8")).toBe("// v1");
    runReg("update", "button", "--force");
  });

  it("diff reports an untouched install as up to date", () => {
    runReg("add", "empty-state", "--yes", "--overwrite");
    expect(runReg("diff", "empty-state")).toContain("is up to date");
  });

  it("remove refuses to delete an item other installed items depend on", () => {
    expect(() => run("remove", "card", "--yes")).toThrow();
    expect(existsSync(join(cwd, "components/ui/Card.tsx"))).toBe(true);
  });


  it("theme add writes the theme file", () => {
    runReg("theme", "add", "dark-slate");
    expect(existsSync(join(cwd, "lib/themes/theme.ts"))).toBe(true);
  });

  it("theme add never silently overwrites an existing theme file", () => {
    const file = join(cwd, "lib/themes/theme.ts");
    const before = readFileSync(file, "utf8");
    expect(runReg("theme", "add", "zinc")).toContain("Skipped");
    expect(readFileSync(file, "utf8")).toBe(before);

    runReg("theme", "add", "zinc", "--as", "zinc");
    expect(existsSync(join(cwd, "lib/themes/zinc.ts"))).toBe(true);
    expect(() => runReg("theme", "add", "zinc", "--as", "../evil")).toThrow();
  });

  it("registry add / list round-trips", () => {
    run("registry", "add", "extra", "https://example.com/registry");
    expect(run("registry", "list")).toContain("extra");
  });

  it("add with --dry-run simulates installation without writing files", () => {
    const dryRunOutput = runReg("add", "toast", "--dry-run");
    expect(dryRunOutput).toContain("[Dry Run]");
    expect(existsSync(join(cwd, "components/ui/Toast.tsx"))).toBe(false);
  });

  it("remove deletes tracked files and updates nativra.lock.json", () => {
    expect(existsSync(join(cwd, "components/ui/RatingStars.tsx"))).toBe(true);
    const removeOutput = run("remove", "rating-stars", "--yes");
    expect(removeOutput).toContain("Removed \"rating-stars\" successfully");
    expect(existsSync(join(cwd, "components/ui/RatingStars.tsx"))).toBe(false);
    const lock = JSON.parse(readFileSync(join(cwd, "nativra.lock.json"), "utf8"));
    expect(lock.items["rating-stars"]).toBeUndefined();
  });

  it("remove requires --force when local modifications exist", () => {
    // Install a component, modify it, try to remove without --force
    runReg("add", "rating-stars", "--yes");
    const file = join(cwd, "components/ui/RatingStars.tsx");
    expect(existsSync(file)).toBe(true);
    writeFileSync(file, "// custom user modification");
    expect(() => run("remove", "rating-stars", "--yes")).toThrow();
    // Succeeds with --force
    const forcedOut = run("remove", "rating-stars", "--yes", "--force");
    expect(forcedOut).toContain("Removed \"rating-stars\" successfully");
    expect(existsSync(file)).toBe(false);
  });

  it("list filters properly with --type (including primitive alias and utility)", () => {
    const componentList = runReg("list", "--type", "component");
    expect(componentList).toContain("button");
    expect(componentList).not.toContain("use-debounced-value");

    const primitiveList = runReg("list", "--type", "primitive");
    expect(primitiveList).toContain("button");

    const utilityList = runReg("list", "--type", "utility");
    expect(utilityList).toContain("cn");
  });

  it("add without components in non-interactive mode errors cleanly", () => {
    expect(() => runReg("add")).toThrow();
  });

  it("doctor passes and doctor --fix recovers missing configuration", () => {
    expect(run("doctor")).toContain("All checks passed");

    const fixDir = mkdtempSync(join(tmpdir(), "nativra-fix-test-"));
    writeFileSync(join(fixDir, "package.json"), JSON.stringify({ name: "fix-test", dependencies: { expo: "~52.0.0", "react-native": "0.76.0", nativewind: "4" } }));
    writeFileSync(join(fixDir, "app.json"), "{}");
    const fixRun = (...args: string[]) => execFileSync("node", [CLI, ...args, "--cwd", fixDir], { encoding: "utf8" });

    const fixOut = fixRun("doctor", "--fix");
    expect(fixOut).toContain("Auto-fixed");
    expect(existsSync(join(fixDir, "nativra.json"))).toBe(true);
    expect(existsSync(join(fixDir, "tailwind.config.js"))).toBe(true);
    rmSync(fixDir, { recursive: true, force: true });
  });

  it("installs v0.2.0 components and hooks and runs nativra audit", () => {
    runReg("add", "chip", "stat-tile", "use-debounced-press", "--yes");
    expect(existsSync(join(cwd, "components/ui/Chip.tsx"))).toBe(true);
    expect(existsSync(join(cwd, "components/ui/StatTile.tsx"))).toBe(true);
    expect(existsSync(join(cwd, "hooks/use-debounced-press.ts"))).toBe(true);

    const auditJsonRaw = run("audit", "--json");
    const report = JSON.parse(auditJsonRaw);
    expect(report.scannedFiles).toBeGreaterThan(0);
    expect(report.score).toBeGreaterThanOrEqual(80);
    expect(report.grade).toBeTruthy();
  });

  it("stores portable project-relative paths in nativra.lock.json and blocks path traversal", () => {
    const lock = JSON.parse(readFileSync(join(cwd, "nativra.lock.json"), "utf8"));
    const buttonFiles = Object.keys(lock.items.button.files);
    expect(buttonFiles).toContain("components/ui/Button.tsx");
    expect(buttonFiles.every((k) => !k.includes("\\") && !k.startsWith("/"))).toBe(true);

    // Path traversal in rollback component ID must be rejected
    expect(() => run("rollback", "../evil")).toThrow();

    // Tampered lockfile pointing outside project root must be rejected on remove
    lock.items["evil-item"] = {
      version: "0.1.0",
      registry: "default",
      stylingTarget: "nativewind",
      installedAt: new Date().toISOString(),
      files: {
        "../outside-target.tsx": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      },
    };
    writeFileSync(join(cwd, "nativra.lock.json"), JSON.stringify(lock, null, 2));
    expect(() => run("remove", "evil-item", "--yes", "--force")).toThrow();
    delete lock.items["evil-item"];
    writeFileSync(join(cwd, "nativra.lock.json"), JSON.stringify(lock, null, 2));
  });

  it("init git-ignores local backups", () => {
    expect(readFileSync(join(cwd, ".gitignore"), "utf8")).toContain(".nativra/");
  });

  it("--version matches package.json", () => {
    const pkg = JSON.parse(readFileSync(resolve(__dirname, "../package.json"), "utf8"));
    expect(execFileSync("node", [CLI, "--version"], { encoding: "utf8" }).trim()).toBe(pkg.version);
  });
});

describe("nativra CLI (src/ project with tsconfig alias)", () => {
  let dir: string;
  const runIn = (...args: string[]) =>
    execFileSync("node", [CLI, ...args, "--cwd", dir, "--registry", REGISTRY], { encoding: "utf8" });

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "nativra-src-"));
    mkdirSync(join(dir, "src"));
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "s", dependencies: { expo: "~52.0.0", "react-native": "0.76.0", nativewind: "4" } }));
    writeFileSync(join(dir, "tsconfig.json"), JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } }));
    execFileSync("node", [CLI, "init", "--yes", "--cwd", dir], { encoding: "utf8" });
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("accepts a relative --cwd without doubling paths", () => {
    execFileSync("node", [CLI, "add", "label", "--yes", "--cwd", basename(dir), "--registry", REGISTRY], {
      cwd: dirname(dir),
      encoding: "utf8",
    });
    expect(existsSync(join(dir, "src/components/ui/Label.tsx"))).toBe(true);
    expect(existsSync(join(dir, basename(dir)))).toBe(false);
  });

  it("installs into src/ but imports through the alias", () => {
    runIn("add", "badge", "--yes");
    const badge = readFileSync(join(dir, "src/components/ui/Badge.tsx"), "utf8");
    expect(badge).not.toContain("@/src/");
    expect(runIn("diff", "badge")).toContain("is up to date");
  });
});


describe("nativra CLI (theme-aware components)", () => {
  let dir: string;
  const runIn = (...args: string[]) =>
    execFileSync("node", [CLI, ...args, "--cwd", dir, "--registry", REGISTRY], { encoding: "utf8" });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("StyleSheet: add installs the theme hook and default theme, and the component reads them", () => {
    dir = mkdtempSync(join(tmpdir(), "nativra-theme-ss-"));
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name: "t", dependencies: { "react-native": "0.76.0" } }));
    execFileSync("node", [CLI, "init", "--yes", "--cwd", dir], { encoding: "utf8" });
    runIn("add", "button", "--yes", "--no-install");

    const button = readFileSync(join(dir, "components/ui/Button.tsx"), "utf8");
    expect(button).toContain('from "@/hooks/use-theme-colors"');
    expect(button).not.toMatch(/"#(18181b|0284c7|ef4444)"/i);
    expect(readFileSync(join(dir, "hooks/use-theme-colors.ts"), "utf8")).toContain('from "@/lib/themes/theme"');
    expect(readFileSync(join(dir, "lib/themes/theme.ts"), "utf8")).toContain("export const themeColors = { light: zinc, dark: zincDark }");
  });

  it("theme add --overwrite switches the palette every component reads", () => {
    runIn("theme", "add", "midnight", "--overwrite");
    expect(readFileSync(join(dir, "lib/themes/theme.ts"), "utf8")).toContain("export const themeColors = { light: midnight, dark: midnightDark }");
  });

  it("NativeWind: add writes theme variables into global.css and flags an unmapped Tailwind config", () => {
    const nw = mkdtempSync(join(tmpdir(), "nativra-theme-nw-"));
    writeFileSync(join(nw, "package.json"), JSON.stringify({ name: "t", dependencies: { expo: "~52.0.0", "react-native": "0.76.0", nativewind: "4" } }));
    writeFileSync(join(nw, "global.css"), "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n");
    writeFileSync(join(nw, "tailwind.config.js"), "module.exports = { content: [], theme: { extend: {} } };\n");
    execFileSync("node", [CLI, "init", "--yes", "--cwd", nw], { encoding: "utf8" });
    const out = execFileSync("node", [CLI, "add", "button", "--yes", "--no-install", "--cwd", nw, "--registry", REGISTRY], {
      encoding: "utf8",
    });

    const css = readFileSync(join(nw, "global.css"), "utf8");
    expect(css).toContain("/* NATIVRA THEME START: zinc */");
    expect(css).toMatch(/--color-primary: \d+ \d+ \d+;/);
    expect(readFileSync(join(nw, "components/ui/Button.tsx"), "utf8")).toContain("bg-primary");
    expect(out).toContain("rgb(var(--color-primary) / <alpha-value>)");
    rmSync(nw, { recursive: true, force: true });
  });
});
