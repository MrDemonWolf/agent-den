# MrDemonWolf Skills

Eight MrDemonWolf workflows as one agent plugin for Claude Code and Codex.

| Skill | What it does |
|---|---|
| `mrdw-brand-guidelines` | Applies MrDemonWolf brand assets, voice and design rules |
| `mrdw-og-image` | Branded OG images for blog posts and portfolio projects |
| `mrdw-youtube-producer` | Scripts, titles, descriptions and thumbnails for the channel |
| `mrdw-social-post-planner` | Platform-specific social post drafts, tracked in a Notion planner |
| `mrdw-uiux-review` | Evidence-backed usability and accessibility review |
| `mrdw-launch-check` | 10 security and 20 legal checks before going live |
| `mrdw-handoff` | Short continuation notes for another chat or agent |
| `mrdw-random-wolf-url` | Wolf-themed demonwolf.dev subdomains for mockups |

## Install

```bash
claude plugin marketplace add MrDemonWolf/agent-den
claude plugin install mrdw-skills@mrdemonwolf
```

```bash
codex plugin marketplace add MrDemonWolf/agent-den
codex plugin add mrdw-skills@mrdemonwolf
```

## Privacy

Skills are instructions only. They run inside your agent and send nothing to MrDemonWolf.

## License

MIT, except:

- `mrdw-brand-guidelines` adapts Anthropic's Apache-2.0 brand-guidelines skill and keeps its `LICENSE.txt`.
- Brand artwork (logos, mascot images, `assets/icon.png`) is © 2026 MrDemonWolf, Inc., all rights reserved, and not covered by the MIT license.
