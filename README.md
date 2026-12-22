# tinydoom.com

Website and API for Tiny Doom game studio.

## Stack

- **Runtime**: Bun
- **Framework**: Next.js (Turbopack)
- **Linting**: Biome
- **Styling**: Tailwind CSS
- **Database**: Vercel Postgres + Drizzle ORM
- **Secrets**: git-crypt

## Development

```bash
bun install
bun dev
```

## Database

```bash
bun run db:migrate # apply committed migrations
bun run db:studio  # open Drizzle Studio
```

## Telemetry

The Hammerbound API contract lives in [`docs/telemetry.md`](docs/telemetry.md).
The weekly Discord cron needs `CRON_SECRET`, `DISCORD_BOT_TOKEN`, and
`TELEMETRY_DISCORD_CHANNEL_ID`. Preview builds migrate their isolated Neon branch.

## Hammerbound wiki

`/wiki/hammerbound` is generated from the game. After any change to Hammerbound's
mechanics, data, balance or art, regenerate it and commit the result:

```bash
bun run wiki:generate ../hammerbound # path to the hammerbound checkout
```

It reads `mechanics/`, `levels/forge.gd`, `levels/hammer_select.gd`,
`levels/upgrade_tree.tscn`, `utils/global/game_state_manager.gd`,
`utils/global/achievement_manager.gd`, `docs/` and `assets/visual/`, and writes
`src/domain/hammerbound-wiki/generated/` and `public/wiki/hammerbound/assets/`.
Every source file and its hash is listed in `generated/catalog.json`.

## Playtesting

`/test-hammerbound` posts validated names and email addresses to Discord. It
needs `DISCORD_BOT_TOKEN` and `PLAYTEST_DISCORD_CHANNEL_ID`.
