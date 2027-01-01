import React from "react";
import { Seo } from "@/lib/head";
import { Link } from "react-router";
import { THEME_PRESETS, toCssVariables, zincTheme } from "@nativra/theme-engine";
import { itemsOfType } from "@/lib/data";
import { itemHref } from "@/lib/item-types";
import { CommandLine } from "@/components/ui/CopyButton";
import { Callout, Defs, P, PageHeader, Section } from "@/components/ui/Prose";
import { CodeBlock } from "@/components/ui/Code";


const TOKEN_DOCS = [
  { term: "background · foreground", desc: "Screen surface and the default text on it." },
  { term: "card · popover", desc: "Raised surfaces (cards, sheets, menus) and their text (-foreground)." },
  { term: "primary", desc: "The main action color — primary buttons, active states, focus rings." },
  { term: "secondary · accent", desc: "Low-emphasis fills for secondary buttons, chips and hovered rows." },
  { term: "muted", desc: "Subtle backgrounds; muted-foreground is for helper text and placeholders." },
  { term: "destructive", desc: "Errors and destructive actions." },
  { term: "success · warning · info", desc: "Status colors: completed and up-trends, pending and caution, neutral tips. Each has a -foreground." },
  { term: "border · input · ring", desc: "Dividers, input outlines and the keyboard focus ring." },
];

const STYLE_DOCS = [
  { term: "radius.button · control · card · surface · chip · small", desc: "Corner radii by role: buttons, inputs, cards, dialogs and sheets, badges, and small marks." },
  { term: "typeScale · fontWeight · headingLetterSpacing", desc: "Every font size is multiplied by typeScale (ts(16) in StyleSheet, type-base in NativeWind); heading, title and label weights; heading tracking." },
  { term: "density · control", desc: "Padding and gaps are multiplied by density (sp(12)); control.height and paddingX size buttons and inputs." },
  { term: "spring", desc: "The movement: stiffness and damping of every spring, how many dp a press flattens by (squash), and how far a sliding part stretches (stretch)." },
  { term: "shadow · scrimOpacity", desc: "Shadows for things that float: dialogs, sheets, toasts and FABs (elevation(level)), and the backdrop behind dialogs (scrim())." },
];

const MOVEMENTS = [
  { term: "Squash", desc: "Buttons, chips, switches and icons flatten while pressed and spring back on release." },
  { term: "Sink", desc: "Rows, cards and tiles shrink slightly, so a large area doesn't wobble." },
  { term: "Travel", desc: "The selected mark of tabs, segments, switches and sliders stretches as it moves and settles." },
  { term: "Pop", desc: "A tick, star, digit or count that just changed bounces once." },
  { term: "Arrive", desc: "Dialogs, sheets and toasts spring in, and leave quickly without a bounce." },
];

const STYLE_USAGE = `import { Text } from "react-native";
import { Pressable } from "@/components/ui/Pressable";
import { sp, surface, themeStyle, ts, useThemeColors } from "@/hooks/use-theme-colors";

export function PromoCard({ onPress }: { onPress: () => void }) {
  const c = useThemeColors();
  return (
    <Pressable
      feedback="sink"
      accessibilityRole="button"
      onPress={onPress}
      style={[surface(c), { borderRadius: themeStyle.radius.card, padding: sp(20) }]}
    >
      <Text style={{ color: c.foreground, fontSize: ts(16), fontWeight: themeStyle.fontWeight.title }}>
        Looks and moves like the components
      </Text>
    </Pressable>
  );
}`;

const TS_USAGE = `import { View, Text } from "react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";

export function Banner() {
  const c = useThemeColors(); // follows the device's light/dark setting
  return (
    <View style={{ backgroundColor: c.muted, borderColor: c.border, borderWidth: 1 }}>
      <Text style={{ color: c.foreground }}>Same tokens as the components</Text>
    </View>
  );
}`;

const THEME_FILE = `// lib/themes/theme.ts — installed with your first component
export const zinc = { background: "#ffffff", primary: "#18181b", /* … */ } as const;
export const zincDark = { background: "#09090b", primary: "#fafafa", /* … */ } as const;

// What every component reads (through useThemeColors / the CSS variables)
export const themeColors = { light: zinc, dark: zincDark } as const;`;

const TAILWIND = `// tailwind.config.js — theme.extend
colors: {
  border: "rgb(var(--color-border) / <alpha-value>)",
  input: "rgb(var(--color-input) / <alpha-value>)",
  ring: "rgb(var(--color-ring) / <alpha-value>)",
  background: "rgb(var(--color-background) / <alpha-value>)",
  foreground: "rgb(var(--color-foreground) / <alpha-value>)",
  primary: { DEFAULT: "rgb(var(--color-primary) / <alpha-value>)", foreground: "rgb(var(--color-primary-foreground) / <alpha-value>)" },
  secondary: { DEFAULT: "rgb(var(--color-secondary) / <alpha-value>)", foreground: "rgb(var(--color-secondary-foreground) / <alpha-value>)" },
  muted: { DEFAULT: "rgb(var(--color-muted) / <alpha-value>)", foreground: "rgb(var(--color-muted-foreground) / <alpha-value>)" },
  accent: { DEFAULT: "rgb(var(--color-accent) / <alpha-value>)", foreground: "rgb(var(--color-accent-foreground) / <alpha-value>)" },
  destructive: { DEFAULT: "rgb(var(--color-destructive) / <alpha-value>)", foreground: "rgb(var(--color-destructive-foreground) / <alpha-value>)" },
  success: { DEFAULT: "rgb(var(--color-success) / <alpha-value>)", foreground: "rgb(var(--color-success-foreground) / <alpha-value>)" },
  warning: { DEFAULT: "rgb(var(--color-warning) / <alpha-value>)", foreground: "rgb(var(--color-warning-foreground) / <alpha-value>)" },
  info: { DEFAULT: "rgb(var(--color-info) / <alpha-value>)", foreground: "rgb(var(--color-info-foreground) / <alpha-value>)" },
  card: { DEFAULT: "rgb(var(--color-card) / <alpha-value>)", foreground: "rgb(var(--color-card-foreground) / <alpha-value>)" },
  popover: { DEFAULT: "rgb(var(--color-popover) / <alpha-value>)", foreground: "rgb(var(--color-popover-foreground) / <alpha-value>)" },
},`;

export default function Theming() {
  const themes = itemsOfType("theme").filter((t) => THEME_PRESETS[t.id]);
  // Real adapter output, trimmed to the color block for readability.
  const css = toCssVariables(zincTheme).split("\n").slice(0, 8).join("\n") + "\n  /* … */\n}";

  return (
    <>
      <Seo title={"Theming"} description={"Nativra themes are semantic color tokens with light and dark palettes. Every component reads them, so switching themes restyles your whole UI."} path="/docs/theming" />
      <PageHeader
        eyebrow="Concepts"
        title="Theming"
        description="A theme is a set of semantic color tokens with a light and a dark palette. Every Nativra component reads them, so one command restyles your whole UI."
        meta={`${themes.length} presets · light and dark`.split(" · ")}
      />

      <Section id="how-it-works" title="How theming works">
        <P>
          <p>
            Every component reads its colors from one file: <code>lib/themes/theme.ts</code>. It is installed with the{" "}
            <strong>zinc</strong> theme the first time you add a component, and holds a light and a dark palette of the same
            semantic tokens.
          </p>
          <ul>
            <li>
              <strong>StyleSheet</strong> components read it through the <Link to="/docs/hooks/use-theme-colors">useThemeColors</Link>{" "}
              hook and follow the device&apos;s light/dark setting.
            </li>
            <li>
              <strong>NativeWind</strong> components use semantic classes (<code>bg-primary</code>,{" "}
              <code>text-muted-foreground</code>) backed by CSS variables in <code>global.css</code>.
            </li>
          </ul>
        </P>
        <CodeBlock code={THEME_FILE} lang="ts" title="lib/themes/theme.ts" />
      </Section>

      <Section id="switch" title="Switch themes">
        <P>
          <p>Replace the theme file with another preset. Every installed component picks up the new palette:</p>
        </P>
        <CommandLine command="npx nativra-cli theme add midnight --overwrite --apply-css" switcher />
        <P>
          <p>
            <code>--overwrite</code> replaces <code>theme.ts</code> (the old one is backed up under the theme it
            replaces — undo with <code>nativra rollback zinc</code> if you had zinc, which also restores the colors in{" "}
            <code>global.css</code>). <code>--apply-css</code> rewrites the CSS variables for NativeWind; it
            is harmless with StyleSheet.
          </p>
        </P>
        <Callout type="tip" title="Customize a preset">
          The theme file is yours: change a value in <code>theme.ts</code> (and, for NativeWind, the matching variable in{" "}
          <code>global.css</code>) to adjust a color everywhere at once.
        </Callout>
      </Section>

      <Section id="tokens" title="Token reference">
        <Defs items={TOKEN_DOCS} />
        <P>
          <p>
            Each token has a matching <code>-foreground</code> where text sits on it (for example{" "}
            <code>primary-foreground</code> for text on a primary button).
          </p>
        </P>
      </Section>

      <Section id="style" title="Nativra's style">
        <P>
          <p>
            Every item has one look and one way of moving. Resting parts are soft and tinted, without outlines or shadows;
            only things that float, such as dialogs and toasts, cast a shadow. Whatever you touch squashes and springs back.
            Colors come from the theme, so all {themes.length} themes share it.
          </p>
        </P>
        <Defs items={MOVEMENTS} />
        <P>
          <p>
            The action always runs as you let go and never waits for the movement. With the device&apos;s Reduce Motion
            setting on, a press only dims and changes are instant. Use the same movements in your own screens with{" "}
            <Link to="/docs/components/pressable">Pressable</Link> and{" "}
            <Link to="/docs/hooks/use-elastic">use-elastic</Link>.
          </p>
          <p>
            The values live in <code>lib/themes/style.ts</code>, installed with your first component. The file is yours, so
            edit it to change every component at once:
          </p>
        </P>
        <Defs items={STYLE_DOCS} />
        <CodeBlock code={STYLE_USAGE} title="components/PromoCard.tsx" />
        <P>
          <p>
            NativeWind components use classes for the same tokens: <code>rounded-card</code> and the other radius roles,{" "}
            <code>type-sm</code> … <code>type-4xl</code>, <code>weight-heading</code>, <code>weight-title</code>,{" "}
            <code>weight-label</code>, <code>surface</code>, <code>field</code>, <code>h-control</code>,{" "}
            <code>px-control</code>, and density-aware spacing (<code>sp-p-4</code>, <code>sp-gap-2</code>, … mirror
            Tailwind&apos;s <code>p-4</code> and <code>gap-2</code>, scaled by the style&apos;s density, while Tailwind&apos;s own
            classes stay unchanged for the rest of your app). The CLI generates them into <code>global.css</code> together with
            the color variables.
          </p>
        </P>
        <Callout title="Coming from 0.4 or earlier">
          Projects that chose the crisp, tailwind, material or ios style keep its shape and still get updates. To move to
          Nativra&apos;s style, run <code>npx nativra-cli add soft --overwrite</code>. Your old file is backed up.
        </Callout>
      </Section>

      <Section id="presets" title="Presets">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {themes.map((t) => {
            const p = THEME_PRESETS[t.id]!;
            return (
              <li key={t.id}>
                <Link to={itemHref("theme", t.id)} className="group block rounded-md border border-border p-2 transition-colors hover:border-foreground/25">
                  <span className="grid h-14 grid-cols-2 overflow-hidden rounded-md" aria-hidden="true">
                    <span className="flex items-end p-2" style={{ background: String(p.light.background) }}>
                      <span className="h-3 w-8 rounded-sm" style={{ background: String(p.light.primary) }} />
                    </span>
                    <span className="flex items-end p-2" style={{ background: String(p.dark.background) }}>
                      <span className="h-3 w-8 rounded-sm" style={{ background: String(p.dark.primary) }} />
                    </span>
                  </span>
                  <span className="mt-2 block px-1 text-sm font-medium">{t.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section id="stylesheet" title="With StyleSheet">
        <P>
          <p>Use the same hook in your own screens so they match the components:</p>
        </P>
        <CodeBlock code={TS_USAGE} title="components/Banner.tsx" />
      </Section>

      <Section id="nativewind" title="With NativeWind">
        <P>
          <p>
            When you add a component and <code>global.css</code> has no theme yet, the CLI writes the theme&apos;s variables
            there between marker comments (later <code>--apply-css</code> runs replace the block). The values are RGB channels
            so opacity modifiers like <code>bg-primary/10</code> work:
          </p>
        </P>
        <CodeBlock code={css} lang="css" title="global.css (generated)" />
        <P>
          <p>
            Map them once in your Tailwind config. <code>add</code> and <code>doctor</code> warn when this is missing, and{" "}
            <code>doctor --fix</code> includes it when it scaffolds a new config:
          </p>
        </P>
        <CodeBlock code={TAILWIND} lang="js" title="tailwind.config.js" />
      </Section>
    </>
  );
}
