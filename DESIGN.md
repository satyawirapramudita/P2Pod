# DESIGN.md: P2Pod Decentralized Encrypted Chat Console

## 1. Visual Theme & Atmosphere
- **Archetype / Reference Identity:** 8-Bit Retro-Cyber CRT Terminal & Pixel Network HUD
- **Emotional Tone & Audience:** Built for privacy-focused developers and peers communicating over LAN with sovereign Solid Pod data vaults. Tactile retro-CRT window chrome meets crisp, legible cryptographic messaging without generic SaaS clutter.
- **Spatial Rhythm & Density:** Dense console layout (`max-width: 1520px`, `12px`–`20px` structural gaps, `16px`–`24px` panel padding) organized into a 3-pane workspace on desktop (`300px` Peer/History Rail, fluid E2EE Chat Window, `300px` Network Topology & Pod Vault HUD), collapsing to 2 panes at `1080px` and dedicated thumb-switched views below `768px`.
- **Lighting & Materiality:** Deep matte CRT obsidian (`#080B16`) backed by a subtle `24px` pixel coordinate grid, framed with `2px solid` steel-indigo window borders (`#526391`), solid magenta/cyan title-bar chrome, and zero-blur `4px 4px 0` hard pixel offset shadows.
- **Liveliness Dials:** `Dial: ENERGY 3 / RHYTHM 2 / MOTION 1`

---

## 2. Color Tokens & State Derivation

Map all colors to the semantic custom properties in `design-tokens.css`. Never use raw hex codes inside components.

| Token | Hex | Role & Usage Rules |
| :--- | :--- | :--- |
| `--surface-canvas` | `#080B16` | Root CRT screen backdrop with subtle coordinate pixel grid |
| `--surface-card` | `#0E1426` | Primary framed CRT window / panel surface |
| `--surface-elevated` | `#161F38` | Modals, active composer bar, highlighted callout windows |
| `--surface-muted` | `#11182E` | Line-number gutters, inset code wells, inactive tab cells |
| `--ink-primary` | `#F2F5FF` | Headlines, chat messages, primary labels (`18.02:1` on canvas, `16.81:1` on card) |
| `--ink-secondary` | `#A9B4D4` | Timestamps, fingerprints, form labels, helper text (`9.50:1` on canvas, `8.87:1` on card) |
| `--ink-muted` | `#7D8BB3` | Decorative line numbers and disabled text (`5.35:1` on canvas; never essential copy alone) |
| `--accent-primary` | `#FF3D9A` | Primary CTA block fill, active window header accent, selected tab marker |
| `--accent-primary-hover` | `#FF6BB5` | Hover state fill for primary CTA (`7.50:1` with `--accent-on-primary`) |
| `--accent-on-primary` | `#080B16` | High-contrast dark ink on `--accent-primary` and `--accent-secondary` (`5.97:1` on magenta, `12.76:1` on cyan) |
| `--accent-secondary` | `#00E5FF` | Secondary syntax tag block, active node-graph link, WebID badge fill |
| `--border-default` | `#526391` | Universal `2px` structural window and input border (`3.32:1` against canvas) |
| `--border-strong` | `#FF3D9A` | Active/selected frame border (`5.97:1` against canvas) |
| `--focus-ring` | `#00E5FF` | High-visibility `2px` solid `:focus-visible` outline (`12.76:1` against canvas) |
| `--status-danger` | `#FF4D5E` | Validation error border, disconnect action, failed sync state (`5.65:1` on card) |
| `--status-success` | `#22E566` | Phosphor green E2EE verified lock, online peer dot, synced Pod state (`10.87:1` on card) |
| `--status-warning` | `#FFD12A` | Arcade gold handshake-in-progress and unsynced local session counter (`12.56:1` on card) |

### State Derivation Formula
- **Hover:** Translate interactive button `-2px, -2px` and expand hard offset shadow from `3px 3px 0` to `5px 5px 0` over `120ms`; primary button shifts fill to `--accent-primary-hover`.
- **Active / Pressed:** Translate `+2px, +2px` and collapse shadow to `1px 1px 0` for tactile mechanical key feel.
- **Focus (`:focus-visible`):** `2px solid var(--focus-ring)` with `outline-offset: 2px`; never `outline: none` without replacement.
- **Disabled:** `opacity: 0.5`, `box-shadow: none`, `cursor: not-allowed`, muted border `--border-default`.

---

## 3. Typography System

- **Display / Headings (`--font-display`):** `"Silkscreen", "Press Start 2P", ui-monospace, monospace`
  - Character: Crisp 8-bit pixel bitmap uppercase display inspired by the `// HELLO, WORLD !` and `WELCOME` CRT screens in the visual references. Reason: anchors P2Pod's terminal-born identity at unmistakable glanceable hierarchy levels.
- **Body & UI Controls (`--font-body`):** `"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace`
  - Character: Open-counter technical monospace legible at long chat reading sessions while keeping cryptographic fingerprints, Peer IDs, and bracketed tags aligned.
- **Monospace / Micro-Labels (`--font-mono`):** `"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace`

| Tier | Size | Weight | Line Height | Tracking | Transform & Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero Display** | `clamp(1.6rem, 3.2vw, 2.5rem)` | `700` | `1.15` | `0.03em` | Styleguide & welcome banner headlines (`--font-display`) |
| **H1** | `clamp(1.2rem, 2vw, 1.5rem)` | `700` | `1.2` | `0.03em` | Primary screen / modal titles (`--font-display` uppercase) |
| **H2** | `1rem` (`16px`) | `700` | `1.25` | `0.04em` | Window title-bar headers (`--font-display` uppercase) |
| **H3** | `0.9375rem` (`15px`) | `600` | `1.35` | `0.02em` | Card & peer item titles (`--font-body`) |
| **Body** | `1rem` (`16px` min) | `400` | `1.55` | `0` | Chat message copy and descriptions (max measure `65ch`) |
| **UI / Button** | `0.875rem` (`14px`) | `600` | `1.2` | `0.04em` | Buttons, tabs, form labels (`--font-body` uppercase) |
| **Micro / Kicker** | `0.75rem` (`12px`) | `500` | `1.35` | `0.05em` | Fingerprints, timestamps, line numbers, `{TAG}` blocks |

---

## 4. Surface, Texture & Signature Assets Strategy

### A. Code-Native Surfaces & Effects (CSS / Inline SVG)
- **Canvas Backdrop:** `24px x 24px` pixel coordinate grid defined via `--pattern-crt-grid` token in `design-tokens.css` over `--surface-canvas` (supports the pixel matrix backdrop from Reference 4 without external images).
- **Window Framing:** `2px solid var(--border-default)` outer frame, top header bar with 3 solid geometric dots (`--accent-primary`, `--accent-secondary`, `--border-default`) and `[PATH]` title, plus a slim bottom status strip inspired by Reference 2's CRT status bar.
- **Pixel Corner Brackets & Segmented Meters:** Inline `shape-rendering="crispEdges"` SVG corner ticks and segmented `8px` rectangular blocks for Pod sync progress.

### B. External / Generated Media Strategy
- **Media Type:** Zero fabricated photography or AI-generated people avatars.
- **Identity Graphics:** Typographic `[P2POD // E2EE]` wordmark in `--font-display`, deterministic `5x5` symmetric pixel identicons rendered as inline SVG from real Ed25519 `fingerprint` hex bytes, and live interactive SVG `PeerTopologyGraph`.
- **Locked Art-Direction Prompt (if future raster sprites are ever requested and approved by the user):**
  > `16-bit pixel art icon on flat #080B16 obsidian background, crisp 1px pixel grid, strict 4-color palette (#FF3D9A hot magenta, #00E5FF electric cyan, #FFD12A arcade gold, #F2F5FF off-white), shape-rendering crispEdges, zero anti-aliasing blur, zero soft drop shadow.`

---

## 5. Observed Reference Components

1. **`CrtWindowFrame`:** Dark terminal window (`--surface-card`, `2px solid` border, `4px` corner radius, `4px 4px 0` hard offset shadow) with a top bar containing 3 solid circular window controls, uppercase `--font-display` title, optional action slot, and a bottom status strip.
2. **`SyntaxTagBadge`:** Crisp `0px`-radius solid rectangular color block (`--accent-secondary`, `--accent-primary`, `--status-success`, or `--status-warning`) with dark `--accent-on-primary` ink, paired with `{...}` or `[...]` monospace metadata from Reference 1.
3. **`PeerTopologyGraph`:** Interactive code-native SVG node-and-link network diagram (from Reference 1's right-hand graph) plotting the Local Node at center, Discovery Platform, discovered LAN Peers, active E2EE session link, and Solid Pod vault status.
4. **`NumberedTerminalStream`:** Message and event log featuring a left line-number gutter (`01`, `02`, `03`...), directional syntax prefix (`>>` sent, `<<` received, `//` system), sender tag block, and timestamp.
5. **`PixelHudMeter`:** Segmented rectangular block bar (`8`–`12` discrete pixel cells) with corner bracket ticks from References 1 and 4, representing real session/sync state.

---

## 6. Component Grammar (Derivation Rules for ALL Unseen Components)

- **Container & Panel Law:** Every panel, modal, card, and dropdown uses `--surface-card` (or `--surface-elevated` for overlays), `2px solid var(--border-default)`, `border-radius: var(--radius-surface)` (`4px`), and `box-shadow: var(--shadow-surface)`.
- **Elevation & Shadow Law:** Hard `0px`-blur pixel offset shadows only: `4px 4px 0 var(--shadow-color)` on windows and modals, `3px 3px 0 var(--shadow-color)` on interactive buttons, and `none` on inset wells and inputs.
- **Corner Radius Law:** `--radius-surface: 4px`, `--radius-control: 2px`, `--radius-badge: 0px`. Never mix pill shapes into buttons, inputs, or badges (circular `50%` is strictly limited to the 3 window-chrome dots and topology graph nodes).
- **Button Hierarchy Law:**
  - *Primary:* `--accent-primary` fill, `--accent-on-primary` ink, `2px solid var(--accent-primary)`, `2px` radius, `3px 3px 0` shadow, uppercase `--font-body` `600`.
  - *Secondary:* `--surface-elevated` fill, `--ink-primary` ink, `2px solid var(--border-default)`, `2px` radius, `3px 3px 0` shadow.
  - *Ghost / Bracketed:* Transparent fill, `--accent-secondary` or `--ink-secondary` ink, `1px solid transparent` (hover switches border to `--border-default`), rendered with `[ LABEL ]` monospace brackets.
  - *Danger:* `--surface-elevated` fill, `--status-danger` ink and `2px solid var(--status-danger)` border.
- **Form & Input Law:** Always render a visible uppercase `--font-mono` label above the control (`htmlFor` bound). Input uses `--surface-canvas` fill, `--ink-primary` text, `2px solid var(--border-default)` (`>= 3.3:1`), `2px` radius, `min-height: 44px`, `font-size: 1rem` (`16px` prevents mobile zoom). Invalid state switches border to `--status-danger` and displays an inline `[ERR]` text message underneath (`aria-describedby`).
- **Progress, Meter & Badge Law:** All meters and status tags use rectangular `0px`-radius pixel blocks or `SyntaxTagBadge` blocks; never soft rounded capsule pills.
- **Iconography Law:** Inline crisp geometric/pixel SVG icons (`16px`–`20px`) paired with visible text labels (`aria-hidden="true"` when beside text, explicit `aria-label` on icon-only controls); zero emoji characters in UI.
- **Motion Law:** `120ms` `cubic-bezier(0.2, 0, 0, 1)` `transform` and `opacity` transitions only (hover/press key shifts). Zero endless pulsing loops. Disabled automatically via `@media (prefers-reduced-motion: reduce)`.

---

## 7. UX, Layout & Stack Guardrails
- **Detected Stack:** `react` (Vite + React + TypeScript in `packages/web-ui`, backed by localhost `WebBridge` HTTP + WebSocket).
- **Responsive Reflow:**
  - Desktop (`>= 1120px`): 3-column asymmetric console (Peers/History | Active E2EE Terminal | Topology & Solid Pod HUD).
  - Tablet (`768px`–`1119px`): 2-column layout (Peers/History | Active E2EE Terminal, with Topology & Pod accessible via header drawer/tab).
  - Mobile (`< 768px`, verified down to `375px`): Full-width single active pane with fixed bottom segmented console nav (`[PEERS]`, `[CHAT]`, `[POD/NET]`) reserving safe bottom padding so message inputs are never covered, zero horizontal scroll, and all interactive controls `>= 44x44px` with `>= 8px` gap.
- **Stack & Accessibility Rules (from `ui-ux-pro-max`):**
  - Native `<dialog>` primitive for modals (`SolidPodModal`, `SwitchProfileModal`, `DirectConnectModal`) moving focus inside on open, trapping `Tab`, closing on `Escape`, and restoring focus to the trigger on close.
  - Stable unique keys (`chatId`, `peerId`, `timestamp:seq`) on all dynamic React lists; lifted WebSocket state in a single `useBridgeClient` hook.
  - Explicit Empty, Loading, and Error states on every data panel explaining cause and next concrete action.

---

## 8. Banned Patterns (Anti-Drift & Anti-Slop)

- No raw hex, `rgb()`, `hsl()`, or `oklch()` literals in component or page files (all colors must live in `design-tokens.css`).
- No default Tailwind palette classes (`bg-slate-*`, `text-gray-*`, `border-zinc-*`, `bg-indigo-*`, `bg-blue-*`, etc.).
- No soft shadow or blur shadow utilities (`shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, `shadow-2xl`).
- No glassmorphism or backdrop-blur utilities.
- No gradient backgrounds or multi-color SaaS text gradients.
- No pill or rounded-full buttons, badges, or inputs (`rounded-full`).
- No em dash characters, AI marketing buzzwords, fabricated statistics, fake testimonials, or emoji used as UI icons.
