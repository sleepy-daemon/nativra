import { describe, it, expect } from "vitest";
import { transformFileImports } from "./transform.js";
import { NativraConfigSchema } from "./config.js";

describe("transformFileImports", () => {
  it("preserves standard imports when default config is used", () => {
    const config = NativraConfigSchema.parse({});
    const input = `
import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useHaptics } from "@/hooks/useHaptics";
`;
    const result = transformFileImports(input, config);
    expect(result).toContain('from "@/lib/utils"');
    expect(result).toContain('from "@/components/ui/Button"');
    expect(result).toContain('from "@/hooks/useHaptics"');
  });

  it("rewrites imports when custom src directories and aliasPrefix are configured", () => {
    const config = NativraConfigSchema.parse({
      componentsDir: "src/components/ui",
      hooksDir: "src/hooks",
      utilsDir: "src/utils/cn",
      aliasPrefix: "~/",
    });
    const input = `
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useHaptics } from "@/hooks/useHaptics";
import { AppHeader } from "@/blocks/AppHeader";
`;
    const result = transformFileImports(input, config);
    expect(result).toContain('from "~/src/utils/cn"');
    expect(result).toContain('from "~/src/components/ui/Button"');
    expect(result).toContain('from "~/src/hooks/useHaptics"');
    expect(result).toContain('from "~/src/components/ui/AppHeader"');
  });

  it("rewrites side-effect, dynamic, require and re-export specifiers too", () => {
    const config = NativraConfigSchema.parse({ componentsDir: "src/components/ui", aliasPrefix: "~/" });
    const input = [
      'import "@/components/ui/polyfill";',
      'const Lazy = React.lazy(() => import("@/components/ui/Sheet"));',
      'const { Card } = require("@/components/ui/Card");',
      'export { Badge } from "@/components/ui/Badge";',
      'const note = "@/components/ui is only text";',
    ].join("\n");
    const result = transformFileImports(input, config, { Avatar: "~/src/components/ui/Avatar" });
    expect(result).toContain('import "~/src/components/ui/polyfill"');
    expect(result).toContain('import("~/src/components/ui/Sheet")');
    expect(result).toContain('require("~/src/components/ui/Card")');
    expect(result).toContain('from "~/src/components/ui/Badge"');
    expect(result).toContain('"@/components/ui is only text"');
    expect(transformFileImports('const A = require("./Avatar");', config, { Avatar: "~/x/Avatar" })).toBe(
      'const A = require("~/x/Avatar");'
    );
  });

  it("respects explicit aliases object", () => {
    const config = NativraConfigSchema.parse({
      aliases: {
        components: "@/custom/ui",
        utils: "@/shared/utils",
        hooks: "@/shared/hooks",
      },
    });
    const input = `
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { useHaptics } from "@/hooks/useHaptics";
`;
    const result = transformFileImports(input, config);
    expect(result).toContain('from "@/shared/utils"');
    expect(result).toContain('from "@/custom/ui/Button"');
    expect(result).toContain('from "@/shared/hooks/useHaptics"');
  });

  it("inserts aliases literally, even when they contain $ replacement patterns", () => {
    const config = NativraConfigSchema.parse({ aliases: { utils: "$lib/$&utils", hooks: "$1/hooks" } });
    const result = transformFileImports('import { cn } from "@/lib/utils";\nimport { x } from "@/hooks/x";\n', config);
    expect(result).toContain('from "$lib/$&utils"');
    expect(result).toContain('from "$1/hooks/x"');
  });

  it("never rewrites an import twice when one folder's alias looks like another's canonical path", () => {
    const config = NativraConfigSchema.parse({ componentsDir: "blocks/ui", blocksDir: "screens" });
    const input = 'import { Pressable } from "@/components/ui/Pressable";\nimport { Hero } from "@/blocks/Hero";\n';
    const result = transformFileImports(input, config);
    expect(result).toContain('from "@/blocks/ui/Pressable"');
    expect(result).toContain('from "@/screens/Hero"');
  });

  it("rewrites theme imports and cross-directory sibling imports", () => {
    const config = NativraConfigSchema.parse({ componentsDir: "components/ui", blocksDir: "components/blocks", themesDir: "theme" });
    const input = `import { Card } from "./Card";
import { Local } from "./Local";
import { tokens } from "@/lib/themes/zinc";
`;
    const result = transformFileImports(input, config, { Card: "@/components/ui/Card" });
    expect(result).toContain('from "@/components/ui/Card"');
    expect(result).toContain('from "./Local"');
    expect(result).toContain('from "@/theme/zinc"');
  });
});

describe("sibling imports named after Object.prototype members", () => {
  it("leaves ./toString and ./constructor alone when no item ships them", () => {
    const config = NativraConfigSchema.parse({});
    const input = `import a from "./toString";\nimport b from "./constructor";\nimport { Card } from "./Card";\n`;
    const result = transformFileImports(input, config, { Card: "@/blocks/Card" });
    expect(result).toContain('from "./toString"');
    expect(result).toContain('from "./constructor"');
    expect(result).toContain('from "@/blocks/Card"');
  });
});
