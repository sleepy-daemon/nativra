import { z } from "zod";

// ---------------------------------------------------------------------------
// Primitive enums & constants
// ---------------------------------------------------------------------------

export const StylingTargetSchema = z.enum(["nativewind", "stylesheet"]);
export type StylingTarget = z.infer<typeof StylingTargetSchema>;

export const PlatformSchema = z.enum(["android", "ios", "web"]);
export type Platform = z.infer<typeof PlatformSchema>;

export const RegistryItemTypeSchema = z.enum([
  "component",
  "hook",
  "utility",
  "block",
  "template",
  "theme",
  "style",
]);
export type RegistryItemType = z.infer<typeof RegistryItemTypeSchema>;

export const ItemStatusSchema = z.enum(["stable", "beta", "experimental", "deprecated"]);
export type ItemStatus = z.infer<typeof ItemStatusSchema>;

export const ITEM_ID_REGEX = /^[a-z][a-z0-9-]*$/;
/**
 * An npm package name. The first character can't be "-", so a registry can't pass a flag such as
 * "--global" to the package manager as if it were a package.
 */
export const NPM_PACKAGE_REGEX = /^(?:@[a-z0-9~][a-z0-9-._~]*\/)?[a-z0-9~][a-z0-9-._~]*$/;
/**
 * A single semver range token. Whitespace, "|" and other shell syntax are rejected because
 * ranges end up in package-manager install commands; compound ranges ("^1 || ^2") are unsupported.
 * A leading "-" is rejected for the same reason as in package names.
 */
export const SEMVER_RANGE_REGEX = /^[a-z0-9^~>=<.*+][a-z0-9^~>=<.*+-]*$/i;
export const SHA256_HEX_REGEX = /^[a-f0-9]{64}$/i;
/** Registry names as used in nativra.json and "<registry>/<id>" references. */
export const REGISTRY_NAME_REGEX = /^[a-z0-9][a-z0-9-]*$/;
export const NO_CONTROL_CHARS_REGEX = /^[^\u0000-\u001f\u007f-\u009f]*$/;

/**
 * Registry source file paths are relative within the installed location. A path is safe when it
 * has no null bytes, no `..` segments, no absolute POSIX prefix, no leading `\`, and no
 * drive-letter prefix (`C:`, `c:`). Enforced at the schema so every consumer of RegistryItem
 * gets containment, not just CLI-side callers.
 */
export function isSafeRegistryPath(input: string): boolean {
  if (typeof input !== "string" || input.length === 0) return false;
  if (input.includes("\0")) return false;
  if (/^[a-zA-Z]:/.test(input)) return false;
  if (input.startsWith("/") || input.startsWith("\\")) return false;
  return !input.split(/[/\\]/).includes("..");
}

// ---------------------------------------------------------------------------
// Accessibility metadata contract (V4 §3 & §15)
// ---------------------------------------------------------------------------

export const AccessibilityMetadataSchema = z.object({
  /** Whether accessibility props or screen-reader labels are mandatory */
  required: z.boolean().default(false),
  /** Standard accessibility role, e.g. "button", "header", "checkbox" */
  role: z.string().max(64).optional(),
  /** Whether component implements accessibilityLabel prop */
  supportsAccessibilityLabel: z.boolean().default(true),
  /** Whether component implements accessibilityHint prop */
  supportsAccessibilityHint: z.boolean().optional(),
  /** Recommended touch target size in dp (e.g. 44 or 48) */
  minTouchTarget: z.number().optional(),
  /** Additional guidance or screen reader notes */
  notes: z.string().max(1000).optional(),
});
export type AccessibilityMetadata = z.infer<typeof AccessibilityMetadataSchema>;

// ---------------------------------------------------------------------------
// Testing metadata contract (V4 §3 & §15)
// ---------------------------------------------------------------------------

export const TestingMetadataSchema = z.object({
  hasUnitTests: z.boolean().default(false),
  hasE2eTests: z.boolean().default(false),
  testedFrameworks: z.array(z.string().max(64)).max(32).optional(),
  notes: z.string().max(1000).optional(),
});
export type TestingMetadata = z.infer<typeof TestingMetadataSchema>;

// ---------------------------------------------------------------------------
// Dependency schemas
// ---------------------------------------------------------------------------

export const NpmDependencySchema = z.object({
  /** npm package name */
  package: z.string().min(1).max(214).regex(NPM_PACKAGE_REGEX, {
    message: "Must be a valid npm package name",
  }),
  /** semver range, e.g. "^1.2.3" */
  version: z.string().min(1).max(64).regex(SEMVER_RANGE_REGEX, {
    message: "Must be a valid semver range",
  }),
  /** whether it's a peer dependency */
  peer: z.boolean().optional(),
});
export type NpmDependency = z.infer<typeof NpmDependencySchema>;

export const RegistryDependencySchema = z.object({
  /** Registry item id, e.g. "button" */
  id: z.string().min(1).max(100).regex(ITEM_ID_REGEX, {
    message: "ID must be lowercase letters, numbers and hyphens, starting with a letter",
  }),
  /** Registry name, defaults to "default" */
  registry: z.string().min(1).max(64).regex(REGISTRY_NAME_REGEX, {
    message: "Registry name must be lowercase letters, numbers and hyphens",
  }).default("default"),
});
export type RegistryDependency = z.infer<typeof RegistryDependencySchema>;

// ---------------------------------------------------------------------------
// Source file schema
// ---------------------------------------------------------------------------

export const SourceFileSchema = z.object({
  /**
   * Relative path within the installed location, e.g. "components/ui/Button.tsx". Control
   * characters are rejected (the CLI prints paths, so they could carry terminal escape
   * sequences), and so are traversal segments, absolute paths and Windows drive letters so the
   * schema itself guarantees the path stays inside the install directory.
   */
  path: z
    .string()
    .min(1)
    .max(260)
    .regex(NO_CONTROL_CHARS_REGEX, { message: "Path must not contain control characters" })
    .refine(isSafeRegistryPath, {
      message: "Path must be a safe relative path within the install location (no '..', absolute paths, or drive letters)",
    }),
  /** Styling target this file is for */
  target: StylingTargetSchema.optional(),
  /** Raw source content (populated during build) */
  content: z.string().max(524288).optional(),
  /** SHA-256 hash of content for integrity checks */
  hash: z.string().regex(SHA256_HEX_REGEX, {
    message: "Hash must be a valid 64-character SHA-256 hex digest",
  }).optional(),
});
export type SourceFile = z.infer<typeof SourceFileSchema>;

// ---------------------------------------------------------------------------
// Platform compatibility matrix
// ---------------------------------------------------------------------------

export const PlatformCompatibilitySchema = z.object({
  android: z.boolean().default(true),
  ios: z.boolean().default(true),
  web: z.boolean().optional(),
  expoGo: z.boolean().optional(),
  /** Minimum Expo SDK version required */
  minExpoSdk: z.number().int().positive().optional(),
  /** Minimum React Native version required */
  minReactNative: z.string().optional(),
  notes: z.string().optional(),
});
export type PlatformCompatibility = z.infer<typeof PlatformCompatibilitySchema>;

// ---------------------------------------------------------------------------
// Registry item (the core unified entity - V4 §3)
// ---------------------------------------------------------------------------

export const RegistryItemSchema = z.object({
  /** Optional JSON schema URI */
  $schema: z.string().optional(),
  /** Unique identifier within the registry, e.g. "button" */
  id: z.string().regex(/^[a-z][a-z0-9-]*$/, {
    message: "ID must be lowercase letters, numbers and hyphens, starting with a letter",
  }),
  /** Display name (e.g. "Button") */
  name: z.string().min(1),
  /** Optional full title */
  title: z.string().optional(),
  /** Short description shown in catalogs */
  description: z.string().min(1),
  type: RegistryItemTypeSchema,
  /** High-level category, e.g. "actions", "layout", "forms", "feedback" */
  category: z.string().optional(),
  status: ItemStatusSchema.default("stable"),
  /** Semver version for this item */
  version: z.string().regex(/^\d+\.\d+\.\d+/, {
    message: "Must be a valid semver string",
  }),
  /** Supported styling targets */
  stylingTargets: z.array(StylingTargetSchema).min(1).max(10),
  /** Platform compatibility details */
  platforms: PlatformCompatibilitySchema,
  /** Source files for each styling target */
  files: z.array(SourceFileSchema).min(1).max(50),
  /** Other registry items this item depends on */
  registryDependencies: z.array(RegistryDependencySchema).max(50).optional(),
  /** npm packages this item requires */
  npmDependencies: z.array(NpmDependencySchema).max(50).optional(),
  /** Peer dependencies (e.g. { "react": "*", "react-native": "*" }) */
  peerDependencies: z.record(z.string().max(214), z.string().max(64)).optional(),
  /** Component usage examples IDs */
  examples: z.array(z.string().max(100)).max(50).optional(),
  /** Accessibility requirements & metadata */
  accessibility: AccessibilityMetadataSchema.optional(),
  /** Testing metadata & status */
  testing: TestingMetadataSchema.optional(),
  /** Tags for search/filter */
  tags: z.array(z.string().max(64)).max(50).optional(),
  /** Relative path to preview image or gif */
  previewImage: z.string().optional(),
  /** Relative path to the item's Markdown documentation file */
  docsPath: z.string().optional(),
  /** Markdown documentation, hydrated from `docsPath` at build time */
  docs: z.string().max(262144).optional(),
  /** Served as items/<id>.json for projects that use it, but left out of registry.json */
  unlisted: z.boolean().optional(),
  /** Deprecation message, set when status is "deprecated" */
  deprecationMessage: z.string().optional(),
  /** ISO date when this item was added */
  addedAt: z.string().datetime().optional(),
  /** ISO date when this item was last updated */
  updatedAt: z.string().datetime().optional(),
});
export type RegistryItem = z.infer<typeof RegistryItemSchema>;

// ---------------------------------------------------------------------------
// Registry manifest (registry.json at the root)
// ---------------------------------------------------------------------------

export const RegistryManifestSchema = z.object({
  /** Registry name, e.g. "default" or a custom org name */
  name: z.string().min(1),
  /** Semver version of the registry format itself */
  schemaVersion: z.string(),
  /** Base URL where registry assets are served */
  baseUrl: z.string().url().optional(),
  /** All items in this registry */
  items: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      title: z.string().optional(),
      description: z.string(),
      type: RegistryItemTypeSchema,
      category: z.string().optional(),
      status: ItemStatusSchema,
      version: z.string(),
      stylingTargets: z.array(StylingTargetSchema),
      tags: z.array(z.string()).optional(),
    })
  ),
});
export type RegistryManifest = z.infer<typeof RegistryManifestSchema>;

// ---------------------------------------------------------------------------
// Compatibility Matrix Contract (V4 §16)
// ---------------------------------------------------------------------------

export interface CompatibilityMatrix {
  reactNative: { min: string; tested: string[] };
  expo: { minSdk: number; testedSdks: number[] };
  react: { min: string; tested: string[] };
  typescript: { min: string; tested: string[] };
  nativewind: { supportedVersions: string[] };
  reactNavigation: { supportedVersions: string[] };
  android: { minSdk: number; targetSdk: number };
  ios: { minDeploymentTarget: string };
}

/**
 * Parsed semver: [major, minor, patch, prerelease]. `prerelease` is the raw suffix text after
 * `-` (e.g. "beta.1" for `1.0.0-beta.1`), or null for a release build. SemVer orders pre-release
 * below release at the same base, so the null is comparison-higher than any string.
 */
export type ParsedVersion = [number, number, number, string | null];

/** Extracts a parsed version from a version or simple range ("^0.76.3", "~52.0.0", "0.100", "1.0.0-beta.1"). */
export function parseVersion(input: string): ParsedVersion | null {
  const match = input.match(/(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2] ?? 0), Number(match[3] ?? 0), match[4] ?? null];
}

/**
 * Compares a pre-release identifier list ("beta.1") by SemVer §11: numeric identifiers compare
 * numerically, alphanumeric compare lexically, numeric < alphanumeric, and a longer run outranks
 * a shorter one when every shared identifier matches.
 */
function comparePrerelease(a: string, b: string): number {
  const ap = a.split(".");
  const bp = b.split(".");
  const len = Math.max(ap.length, bp.length);
  for (let i = 0; i < len; i++) {
    const x = ap[i];
    const y = bp[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const xn = /^\d+$/.test(x) ? Number(x) : null;
    const yn = /^\d+$/.test(y) ? Number(y) : null;
    if (xn !== null && yn !== null) {
      if (xn !== yn) return xn - yn;
      continue;
    }
    if (xn !== null) return -1;
    if (yn !== null) return 1;
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

/** Numeric semver comparison: negative if a < b, 0 if equal, positive if a > b. */
export function compareVersions(a: ParsedVersion, b: ParsedVersion): number {
  for (let i = 0; i < 3; i++) {
    const diff = (a[i] as number) - (b[i] as number);
    if (diff !== 0) return diff;
  }
  // Pre-release sorts lower than release: `1.0.0-beta` < `1.0.0`.
  if (a[3] === null && b[3] === null) return 0;
  if (a[3] === null) return 1;
  if (b[3] === null) return -1;
  return comparePrerelease(a[3], b[3]);
}

/** Minimums are what the registry supports; "tested" lists what the examples and preview app run (Expo SDK 58 since 0.3). */
export const DEFAULT_COMPATIBILITY_MATRIX: CompatibilityMatrix = {
  reactNative: { min: "0.74.0", tested: ["0.74.5", "0.76.0", "0.76.3", "0.88.1"] },
  expo: { minSdk: 51, testedSdks: [51, 52, 58] },
  react: { min: "18.2.0", tested: ["18.2.0", "18.3.1", "19.0.0", "19.3.0"] },
  typescript: { min: "5.0.0", tested: ["5.3.3", "5.4.5", "5.9.3", "6.0.3"] },
  nativewind: { supportedVersions: ["^4.0.1", "^4.1.0", "^4.2.0"] },
  reactNavigation: { supportedVersions: ["^6.0.0", "^7.0.0"] },
  android: { minSdk: 24, targetSdk: 35 },
  ios: { minDeploymentTarget: "15.1" },
};

export interface ProjectEnvironment {
  reactNative?: string | undefined;
  expoSdk?: number | undefined;
  react?: string | undefined;
  typescript?: string | undefined;
  nativewind?: string | undefined;
  tailwindcss?: string | undefined;
}

export interface CompatibilityCheckResult {
  compatible: boolean;
  warnings: string[];
  errors: string[];
}

/**
 * Validates consumer project dependencies against the versioned compatibility matrix.
 */
export function checkProjectCompatibility(
  env: ProjectEnvironment,
  matrix: CompatibilityMatrix = DEFAULT_COMPATIBILITY_MATRIX
): CompatibilityCheckResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (env.expoSdk !== undefined && env.expoSdk < matrix.expo.minSdk) {
    errors.push(
      `Installed Expo SDK (${env.expoSdk}) is below minimum supported SDK ${matrix.expo.minSdk}.`
    );
  }

  if (env.reactNative) {
    const installed = parseVersion(env.reactNative);
    const minimum = parseVersion(matrix.reactNative.min);
    if (installed && minimum && compareVersions(installed, minimum) < 0) {
      warnings.push(
        `React Native version ${env.reactNative} is below tested minimum ${matrix.reactNative.min}.`
      );
    }
  }

  // NativeWind sources are written for one NativeWind major, which pins its Tailwind major.
  const nativewind = env.nativewind ? parseVersion(env.nativewind) : null;
  const supportedMajors = new Set(
    matrix.nativewind.supportedVersions.map((r) => parseVersion(r)?.[0]).filter((m): m is number => m !== undefined)
  );
  if (nativewind && supportedMajors.size > 0 && !supportedMajors.has(nativewind[0])) {
    warnings.push(
      `NativeWind ${env.nativewind} isn't supported: Nativra's NativeWind sources target ${matrix.nativewind.supportedVersions.join(" / ")}. ` +
        `Use the StyleSheet target, or NativeWind ${[...supportedMajors].join("/")}.`
    );
  }
  const tailwind = env.tailwindcss ? parseVersion(env.tailwindcss) : null;
  if (nativewind && nativewind[0] === 4 && tailwind && tailwind[0] !== 3) {
    warnings.push(`NativeWind 4 needs Tailwind CSS 3, but the project has tailwindcss ${env.tailwindcss}.`);
  }

  return {
    compatible: errors.length === 0,
    warnings,
    errors,
  };
}

