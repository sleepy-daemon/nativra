# Elastic Style Implementation Plan

> Executed natively in one session at the owner's request ("start all of em"). Nothing is committed: the owner keeps edits uncommitted.

**Goal:** Every UI item in the registry uses one squash-and-spring style, with no other style to pick.

**Architecture:** A `use-elastic` hook holds the spring and the travel, pop and arrive movements, on React Native's `Animated` with the native driver. A `pressable` component wraps React Native's `Pressable` and is what every item presses with. The style tokens stay in `style.ts`.

**Spec:** ../specs/2026-12-28-elastic-style-design.md

## Global Constraints

- No new npm packages. Expo SDK 51 and later, React 18 and 19.
- Spring: stiffness 400, damping 21, mass 1, squash 5 dp, stretch 0.28.
- Reduce Motion: no transform animation; presses dim.
- NativeWind and StyleSheet versions behave the same.
- Published CLI versions must still `add` and `update` in projects on any of the five old styles.

## Review Focus

1. A project with an older `use-theme-colors` file adds a new component: `themeStyle.spring` is missing, so `use-elastic` needs its own defaults.
2. Reduce Motion turned on: presses dim, nothing moves.
3. Right-to-left layout: the switch knob and selected segment travel the other way.
4. `style` given as a function of `pressed` to the new Pressable still works.
5. A disabled control doesn't move.

## Tasks

### 1. Shared parts
Files: `packages/theme-engine/src/index.ts`, `registry/default/hooks/use-elastic/`, `registry/default/components/pressable/`, `use-theme-colors.ts`.
Produces:
- `Pressable(props: PressableProps & { feedback?: "squash" | "sink" | "none" })`
- `spring(value: Animated.Value, toValue: number): Animated.CompositeAnimation`
- `squashScale(width, height, feedback): { x: number; y: number }`
- `useTravel(x: number): style`, `usePop(value: unknown): style`, `useArrive(visible: boolean, from?: number): style`
- [ ] Tests for `squashScale` limits and the token defaults, then the code
- [ ] `pnpm themes:generate`

### 2. Components (52, including `pressable`)
- [ ] Failing registry test: no item imports `Pressable`, `Switch` or `Touchable*` from `react-native`, except `pressable`
- [ ] Convert imports, dependencies and press feedback everywhere
- [ ] Travel: tabs, segmented-control, switch, slider, progress, accordion, bottom-tab-bar, pagination-dots
- [ ] Pop: badge, checkbox, radio-group, rating-stars, otp-input
- [ ] Arrive: dialog, select, country-picker, toast; bottom-sheet takes the shared spring

### 3. Blocks and templates
- [ ] Same conversion; the registry test passes

### 4. One style
- [ ] `unlisted` in the item schema; the builder leaves unlisted items out of `registry.json` but writes `items/<id>.json`
- [ ] Remove `style` command, `init --style` and its question, and the docs, preview, playground and agent-server mentions
- [ ] CLI test: a project on `crisp` can still `add` and `update`

### 5. Docs and release notes
- [ ] Theming page, item docs, READMEs, CLAUDE.md, changelog, examples; old `/docs/styles` links redirect

### 6. Verify
- [ ] Build, typecheck, lint, tests, registry checks, audit
- [ ] Browser: press, travel, pop, arrive, reduced motion; every item in light and dark
