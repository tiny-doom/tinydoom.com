# Hammerbound wiki

## Work area

- Branch: `lemon/hammerbound-wiki`.
- Worktree: `/home/lemon/git/tiny-doom/tinydoom.com/.worktrees/lemon--micro-fix--hammerbound-wiki`.
- Manager: Agency pane `%162`. Worker reports only to the manager and never opens Lemon's browser.
- Game checkout: `/home/lemon/git/tiny-doom/hammerbound`, strictly read-only. Lemon has trailer work there.
- All work stays local. No push, merge or deployment. No tests, lint, typecheck or build runs without approval. Generator execution and requested screenshot rendering are allowed.

## Current decisions

- The wiki lives only under `/wiki/hammerbound`. Homepage and site chrome stay untouched; Lara is redesigning them.
- Familiar wiki structure: left navigation, short lead, numbered contents, dense top-right infobox, plain ruled headings, icon tables and bottom navboxes.
- Variants: `parchment` and `forge-wiki`. The v3 structure was approved by the manager; v4 adds the requested game-art backdrop, translucent panels, stronger section bars and larger Retrobit WIKI masthead. Lemon has not selected a variant.
- AI-written player summaries are allowed. AI-generated artwork is forbidden.
- All game content is visible. No click-to-reveal or spoiler gates.
- Hover tooltips appear only with `(hover: hover) and (pointer: fine)`. Touch links navigate.
- Artwork is native game/asset-pack art or deterministic composition. Pixel images use native dimensions or integer scaling. Palette and fonts come from the game.
- Game balance values come from generated data. Checked-in generated files let the eventual site build without the game checkout.

## Completed

- V4 Crescendo page in `src/domain/hammerbound-wiki/components/classic-wiki/crescendo-wiki.tsx`, exported through `public.ts`. Replaced the abandoned directions and their CSS.
- One swappable asset tree: `public/wiki/hammerbound/assets`. One theme file: `src/domain/hammerbound-wiki/theme.css`.
- Real skill-tree tooltip frame for infobox and desktop item tooltips.
- Procedural backdrop combines the native `sparkles_dark_bg` sprites, game palette and composited forge scene. No generated artwork services used.
- V4 screenshot set: `/home/lemon/.agents/artifacts/hammerbound-wiki/directions/v4/{parchment,forge-wiki}-{desktop,mobile,tooltip}.png`. Capture script is beside them. All images/fonts load and viewport painting completes before capture. The dev server on port 3197 is stopped.
- Reference screenshot: `directions/v3/reference-stardew.png`, Galaxy Sword article. Stardew worked in Chromium; `web_fetch` returned 403. Terraria and Hades wiki.gg text was available through `web_fetch`; their Chromium pages returned bot checks.
- `scripts/wiki/generate.mjs` runs clean and emits 150 entries across 10 sections from 158 source files: 6 hammers, 7 metals, 42 normal skills, 39 void skills, 3 sword-system articles, 6 foods, 13 smashables, 3 streak/stamina articles, 2 currency articles, 29 achievements.
- Helpers: `godot.mjs` parses source literals and scenes; `catalog.mjs` assembles entries and prerequisite relationships; `assets.mjs` handles artwork provenance; `search-index.mjs` emits the build-time search index.
- Generated records under `src/domain/hammerbound-wiki/generated`: `crescendo.json`, `catalog.json`, `search-index.json`, `assets.json`, `asset-allowlist.json`.
- Asset manifest includes 113 source assets and excludes 8 known AI smashable sheets. Lara's piggy bank, rubber duck, watermelon, teapot and vase replacements are included. The bee sprite is not referenced or copied.
- Provenance rule is per file: exclude explicit AI-generation evidence, not the word “placeholder.” Skill icons are allowed asset-pack extracts. Later Lara replacement commits supersede older AI evidence. Uncommitted replacements of known AI art stay excluded until their bytes match a human-art commit.

## Commands

```sh
bun scripts/wiki/generate.mjs /home/lemon/git/tiny-doom/hammerbound
bun scripts/wiki/search-index.mjs
bun run dev --port 3197
node /home/lemon/.agents/artifacts/hammerbound-wiki/directions/v4/capture.mjs
```

Prototype route: `/wiki/hammerbound/crescendo?direction=parchment` or `?direction=forge-wiki`.

## Next

1. Await the manager's design feedback; keep working on data/routing meanwhile.
2. Add the typed catalog and tooltip models and server accessors. No spoiler filtering.
3. Add static wiki home, section and item routes, canonical item URLs such as `/wiki/hammerbound/hammers/crescendo`, and a search page consuming the generated index.
4. Add per-page title, description, canonical URL and OpenGraph metadata, VideoGame/Article JSON-LD and sitemap entries.
5. Wire search-index generation into the site build; full source generation remains a separate command requiring the game checkout.
6. Complete player-facing summaries, numeric coverage and sprite-sheet crops while wiring the section pages. Existing catalog entries contain sourced summaries and facts, not finished articles. Account for scene overrides as consumers are added.

## Source details

- Godot strings can escape apostrophes even inside double-quoted strings. The parser normalizes that before JSON decoding.
- Void-tree prerequisite NodePaths can cross the instance boundary to normal-tree Prestige. The generator resolves mounted paths under `UpgradeNodes/VoidTree` against both scenes.
- Cooking and tier-0 smashing are now unlocked by `goofsmithing`, not the old `cooksmithing` / `blacksmashing` IDs. The game documents and `LEGACY_UPGRADE_IDS` still contain old names.
- Other docs can be stale: current script stamina is 60 / 30 per hit / 15 refill; docs still say 55 / 25 / 15. Actual `.gd` and `.tscn` values take precedence.
