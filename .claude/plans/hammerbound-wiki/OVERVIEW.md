# Hammerbound wiki

## Work area

- Branch: `lemon/hammerbound-wiki`.
- Worktree: `/home/lemon/git/tiny-doom/tinydoom.com/.worktrees/lemon--micro-fix--hammerbound-wiki`.
- Manager: Agency pane `%162`. Worker reports only to the manager and never opens Lemon's browser.
- Game checkout: `/home/lemon/git/tiny-doom/hammerbound`, strictly read-only. Lemon has trailer work there.
- Manager handles the push and pull request. No merge or deployment.
- Source generation and requested screenshots are allowed. Tests, lint, typecheck and build have not run.

## Decisions

- Public routes live only under `/wiki/hammerbound`. Homepage and site chrome are unchanged.
- Parchment is the only skin. There is no theme selector or query-string preview. Theme tokens live in `src/domain/hammerbound-wiki/theme.css`.
- The wiki layout reuses the site's `StarField` and `SaucerField` components over its purple-to-blue gradient. The old forge backdrop and its assets are removed.
- Familiar wiki structure: left navigation, short lead, numbered contents, top-right infobox, ruled headings, item tables and bottom navboxes.
- AI-written player summaries are allowed. AI-generated artwork is forbidden. All game content is visible without spoiler gates.
- Hover tooltips require `(hover: hover) and (pointer: fine)`. Touch links navigate.
- Pixel images use native dimensions or integer scaling. Fonts, palette and card borders come from the game.

## Completed

- Generated catalog contains 150 entries across 10 sections from 151 source files: 6 hammers, 7 metals, 42 normal skills, 39 void skills, 3 sword-system articles, 6 foods, 13 smashables, 3 streak/stamina articles, 2 currency articles and 29 achievements.
- Typed catalog accessors, shared item tooltips, canonical static home/section/item routes and server-rendered search use checked-in JSON. Builds regenerate the search index without the game checkout.
- Metadata includes titles, descriptions, canonical URLs, OpenGraph cards, VideoGame/Article JSON-LD and `/wiki/hammerbound/sitemap.xml`.
- Hammer, metal, cooking, smashing, currency and streak articles have player guides. Numeric facts account for inherited cooking defaults and relevant scene overrides.
- Metal unlocks use current game IDs. Kingsbane, Nightsilver and Voidstone describe their current standard-bump behavior, not stale planned mechanics.
- Manifest includes 99 source assets and excludes all 9 known AI smashable sheets, including `bee.png`. Lara's piggy bank, rubber duck, watermelon, teapot and vase replacements are included.
- Parser and catalog seam tests are written and have not run.

## Evidence and handoff

- Requested headless capture returned HTTP 200 for home, Crescendo, Steel, a normal-tree upgrade and search at desktop and mobile sizes.
- Screenshots and capture script: `/home/lemon/.agents/artifacts/hammerbound-wiki/pr-evidence/`.
- PR body draft: `/home/lemon/.agents/artifacts/hammerbound-wiki/pr-body.md`.
- Manager owns the dev runtime on port 3197 and stops it after capture.

## Commands

```sh
bun scripts/wiki/generate.mjs /home/lemon/git/tiny-doom/hammerbound
bun scripts/wiki/search-index.mjs
bun run dev --port 3197
node /home/lemon/.agents/artifacts/hammerbound-wiki/pr-evidence/capture.mjs
```

## Source details

- Godot string parsing handles escaped apostrophes. Void prerequisites can cross the mounted void-tree instance into normal-tree Prestige.
- Cooking and tier-0 smashing use `goofsmithing`. Metal unlock IDs include `steelsmithing`, `goldsmithing`, `mithrilsmithing`, `banesmithing`, `nightsilversmithing` and `voidstonesmithing`.
- Actual `.gd` and `.tscn` values take precedence over game documents. Art provenance is per file; newer committed Lara replacements supersede older AI evidence.
