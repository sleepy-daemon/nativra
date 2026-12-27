# Elastic: Nativra's one style

Status: waiting for approval. Nothing is built yet.

## Why

Four of the five current styles are modelled on shadcn/ui, Tailwind UI, Material and Apple. The default, Soft, could belong to any library. Nativra should be recognisable by how it responds to touch, which web libraries built around hover can't do.

**Decided by the owner:** the squash-and-spring movement, no key-like edges, the same style on everything with a UI (components, blocks and templates), and **no option to pick another style**.

## What it feels like

Things behave like firm rubber. They give under your thumb, spring back, and stretch when they travel.

| Movement | When | What happens |
|---|---|---|
| **Squash** | Pressing a control | It gets shorter and slightly wider, then springs back |
| **Sink** | Pressing a row, tile or other large area | It shrinks a little and evenly. Large areas never squash |
| **Travel** | A selection or knob moves | It stretches in the direction it moves, then settles |
| **Pop** | A value or state changes | One quick bounce of the number or mark |
| **Arrive** | A sheet, dialog, menu or toast opens | It springs into place once. It closes faster, with no bounce |

Rules:

- Squash is measured in dp, not percent, so a wide button and a small one feel like the same material.
- A press starts moving at once. The action runs on release and never waits for a movement.
- Any movement can be interrupted: a new touch continues from where the element is.
- Things move only because of the user or a changed value. Nothing loops or moves to decorate.
- Disabled controls don't move.
- With the phone's Reduce Motion setting on, nothing squashes, stretches or bounces. Presses dim and changes appear at once.

At rest: full pills for controls, generously rounded cards, tinted fills instead of outlines and shadows. Only things that float (sheets, dialogs, menus, toasts, FAB) have a shadow. Colours still come from the theme.

## Strength

| | Squash | Overshoot | Settles in | Fits |
|---|---|---|---|---|
| Calm | 3 dp | almost none | about 0.12 s | Banking, health, work tools |
| **Springy** (proposed default) | 5 dp | under 1 dp | about 0.26 s | Most apps |
| Bouncy | 8 dp | about 2 dp, three swings | about 0.46 s | Games, kids, social |

Figures are calculated from the prototype's spring settings for a released press. They need tuning on a real phone. Nativra ships one strength.

## Goals

- One style on all 85 UI items, in both the NativeWind and StyleSheet versions.
- No style picker anywhere: CLI, docs, playground or agent server.
- Projects already using one of the five old styles keep working.
- Colour themes (Zinc, Violet and the rest) stay. They change colour, not style.

## Not goals

- New native packages.
- Stopping people editing their own copy. `style.ts` is still a file in their project, as with all Nativra source.
- Haptics by default. `use-haptics` stays opt-in, because constant vibration is tiring.
- Restyling the docs website itself. Its live previews will show Elastic.

It fails if the interface feels slow, if text is hard to read while moving, or if a screen mixes Elastic items with items that snap.

## How it works today

- A press snaps between two sizes, with no animation (`pressedStyle` in `use-theme-colors`).
- In the StyleSheet versions, 22 components and 7 blocks have pressable parts and never call that helper.
- `Switch` is the phone's own control, so it can't stretch.
- `SegmentedControl` animates, but ignores Reduce Motion.

A new style setting alone would therefore miss a large part of the library.

## Approaches

1. **One shared pressable and one motion hook, on React Native's built-in `Animated` (chosen).** Every item uses them. No new packages, one place to tune. Cost: every interactive item is edited once.
2. **The same on Reanimated.** Smoother hand-off between gestures and springs, but even a Button would need native packages and a new app build.
3. **Animation code inside each component.** No shared files, but some 90 pressable parts in two versions would drift apart, which is the problem today.

## Parts

- **Style tokens** (`theme-engine`): one style, with a new `spring` group (stiffness, damping, squash, stretch). The `press`, `surface` and `field` choices go, along with the code that switches on them. A `style.ts` without the new tokens gets Elastic's defaults.
- **`pressable` registry item:** takes the same props as React Native's `Pressable`, plus `feedback="squash" | "sink" | "none"`.
- **`use-elastic` hook:** travel, pop and arrive, with Reduce Motion handled inside.
- **Switch:** drawn by Nativra instead of the phone, with the same props, the `switch` role and right-to-left support.
- **BottomSheet:** keeps its Reanimated drag and takes its spring numbers from the style.
- **A check in CI:** fails when a registry item imports `Pressable` or `Switch` from `react-native` directly, outside the two items that wrap them. This is what keeps future items consistent.

## Removing the other styles

Gone from view: the `style list` and `style add` commands, `init --style` and its question, the Styles section and pages in the docs, the style menus on previews and in the playground, and mentions in the READMEs and agent server. Old docs links redirect to the Theming page.

**The five old style files stay on the server, unlisted.** Published CLI versions fetch the installed style by name. Tested on a copy of the registry with a project using Crisp:

| | `update` | `add badge` |
|---|---|---|
| Crisp deleted | Fails | Fails, so nothing more can be installed |
| Crisp unlisted, file still served | Works | Works |

An existing project keeps its corner, spacing and shadow values, because `style.ts` is its own file. It gets the new movement as it updates each component. Nativra's own style keeps the id `soft` on the server for the same reason: every published component depends on that name. Users only ever see "Nativra".

This is a breaking change for anyone using `--style` or `style add`, so it is released as 0.5.0 with a changelog note.

## Every item

Each is listed once, under its main movement. Any pressable part inside it squashes or sinks as well.

<!-- inventory:start -->
**Components (51)**

- Squash: action-tile, alert, button, chip, code-scanner, color-swatch, date-picker, error-boundary, fab, header-bar, icon-button, time-picker
- Sink: data-table, list-item, swipeable-row
- Travel: accordion, bottom-tab-bar, pagination-dots, progress, segmented-control, slider, switch, tabs
- Pop: badge, checkbox, otp-input, radio-group, rating-stars
- Arrive: bottom-sheet, country-picker, dialog, select, toast
- Fields, filled pills with a focus change and no squash: credit-card-input, form-field, input, phone-input, search-bar, textarea
- Resting look only: avatar, card, image-with-fallback, label, safe-area, section-list, separator, skeleton, spinner, stack, stat-tile, text

**Blocks (23)**

- Squash: app-header, empty-state, login-form, order-summary, pricing-card, register-form, user-profile
- Sink: app-sidebar, chat-bubble, notification-item, payment-method-card, product-card, search-results-row, team-member-row, transaction-history, transaction-row
- Travel: settings-list, stat-progress-card
- Arrive: filter-sheet
- Resting look only: activity-timeline, kpi-comparison-card, metric-card, mini-sparkline-card

**Templates (11)**, which take their movement from the items above, plus their own pressable parts:

account-settings-flow, analytics-dashboard, auth-flow, booking-flow, chat-flow, ecommerce-flow, fintech-wallet, onboarding-flow, profile-flow, settings-flow, social-feed
<!-- inventory:end -->

## Order of work

Each step can be reviewed alone.

1. Tokens, `pressable`, `use-elastic`, then Button, Chip, Switch and SegmentedControl. **Try these on a real iPhone and Android phone and tune the numbers before going on.**
2. The other components.
3. Blocks and templates, and the CI check.
4. Docs and examples, then remove the style picker and unlist the old styles.

The docs site is also the live registry, so nothing is deployed until step 4 is done. Otherwise new users would get a half-converted library.

## Done when

- Every item above follows it in both versions, and the CI check passes.
- Tests cover the spring numbers, Reduce Motion, disabled controls, and that a project with an old style can still `add` and `update`.
- Every item has been looked at in light and dark, in at least Zinc and Violet, on the web preview.
- Step 1 has been tried on both phone systems, and scrolling a long list of pressable rows stays smooth.

## Left to the builder

The spring maths for stretch, how the shared pressable takes NativeWind classes, file layout, and test structure.
