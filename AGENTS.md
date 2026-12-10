# AGENTS.md

MrDemonWolf's plugin marketplace for Claude Code and Codex, plus its catalog
site on GitHub Pages. Modeled on `../homebrew-den` (same site look and CI shape).

## Layout

| Path | What |
|---|---|
| `.claude-plugin/marketplace.json` | Claude Code catalog. |
| `.agents/plugins/marketplace.json` | Codex catalog. Must list the same plugins in the same order (tested). |
| `plugins/mrdw-skills/` | In-repo skills plugin. `skills/` is a **derived copy**. |
| `site.json` | Site-only extras: Gemini install URL, requirements, setup text. |
| `src/` | Astro site. `src/lib/catalog.mjs` is the only catalog parser. |

## Rules

- **Never edit `plugins/mrdw-skills/skills/` by hand.** The source is
  `cli-ai-conversations/mrdemonwolf/agent-skills/packages/claude/*.zip`.
  Refresh with `scripts/sync-skills.sh` after repackaging there.
- **Only ship skills MrDemonWolf wrote.** `mrdw-humanizer` is Siqi Chen's (MIT)
  and stays out. Keep third-party license files (brand-guidelines' Apache
  LICENSE.txt) inside their skill.
- **External plugins are referenced, not copied.** `divi-mcp` lives in
  `MrDemonWolf/mcp-for-divi` under `plugin/`; bump its `version` in both
  marketplace files when it releases.
- A plugin version change means: plugin manifests, both marketplace entries,
  and the README table.

## Branding

- Logos and favicons come **only** from `../website/apps/website/public/`
  (brand kit: `brand/kit/`, rules: `apps/website/src/data/brand.json`). Copy
  files byte-for-byte; never redraw, recolor, crop or invent a mark.
- Site tokens in `src/styles/global.css` mirror that palette and type
  (Montserrat 500 headings, Roboto body, JetBrains Mono). Sky Blue fills take
  navy text, never white.
- Brand artwork is © 2026 MrDemonWolf, Inc., all rights reserved, and is excluded
  from the MIT license (see `LICENSE`). Keep that notice when adding art.

## Checks

```bash
npm test           # catalog consistency
npm run validate   # claude plugin validate (marketplace + each plugin)
npm run build      # site
```

Local install test without touching your real config:
`CLAUDE_CONFIG_DIR=$(mktemp -d) claude plugin marketplace add .` and
`CODEX_HOME=$(mktemp -d) codex plugin marketplace add .`.
