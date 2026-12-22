# Hammerbound wiki design directions

## Phase 1

Build three Crescendo page directions from one generated data record, with desktop, mobile and linked-item hover screenshots. Stop for Lemon's choice. No commits, merges, deployments or validation suites.

## Decisions

- Route: `/wiki/hammerbound/crescendo`; temporary `direction` query selects `field-guide`, `forge`, or `in-game`.
- Generator reads the game checkout without modifying it. Numeric balance values, palette, descriptions and assets come from game sources.
- Public prose uses excerpts of existing game documentation and in-game descriptions. No generated art, voices or prose.
- Feature code lives in `src/domain/hammerbound-wiki`; routes compose it. All swappable assets live in `public/wiki/hammerbound/assets`; one theme CSS owns palette, fonts, frames and direction styling.
- Skill-tree nine-patch frame uses the game's original texture and its 21-pixel patch margins. Item links show the same frame on hover/focus; native details conceals a spoiler block.
- Assumption: three different visual systems are preferable to three recolors. The directions share source data and reusable content blocks.

## Work

1. Completed: generator extracts Crescendo values and in-game prose, parses the Aseprite palette, copies game art and composites the hammer from scene geometry. Every source file has a SHA-256 provenance entry.
2. Completed: field-guide, forge and in-game directions share the generated page record, native tooltip frame, spoiler block and one theme file. The in-game direction composes a full forge scene from native sprites and scene regions, then places framed content panels on the game's stone background and chalk glyphs. Songbook was replaced after manager review.
3. Completed: captured full-page 1440px desktop and 390px mobile screenshots plus a linked Mithril hover screenshot for each direction. Current artifacts: `/home/lemon/.agents/artifacts/hammerbound-wiki/directions/v2/`. Shared revisions include a complete sourced how-to paragraph, visible comma grouping and full-size multiplier glyphs. Forge has a tighter hero without the dim wall strip.

## Resume

- Regenerate: `bun scripts/wiki/generate.mjs /home/lemon/git/tiny-doom/hammerbound`.
- Render: `bun run dev --port 3197`.
- Page: `/wiki/hammerbound/crescendo?direction=field-guide` (also `forge` and `in-game`).
- Capture script: `/home/lemon/.agents/artifacts/hammerbound-wiki/directions/v2/capture.mjs`.
- No commits or suite runs. Waiting for Lemon's selection.

## Later phases

Index, search, complete content generation, production tooltip behavior, metadata, sitemap and structured data wait for Lemon's direction choice.
