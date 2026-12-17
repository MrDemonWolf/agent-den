# Agent Den

A plugin marketplace for [Claude Code](https://code.claude.com) and [Codex](https://developers.openai.com/codex) by [MrDemonWolf, Inc.](https://www.mrdemonwolf.com): MCP servers and skills you install with one command.

## Quick Start

```sh
# Claude Code
claude plugin marketplace add MrDemonWolf/agent-den
claude plugin install <plugin>@mrdemonwolf

# Codex
codex plugin marketplace add MrDemonWolf/agent-den
codex plugin add <plugin>@mrdemonwolf
```

## Available Plugins

| Plugin | Version | Kind | Description | Gemini CLI |
| ------ | ------- | ---- | ----------- | ---------- |
| `divi-mcp` | 0.5.0 | MCP server | Edit Divi 5 WordPress pages as a tree, with version-checked writes and automatic snapshots. | `gemini extensions install https://github.com/MrDemonWolf/mcp-for-divi` |
| `mrdw-skills` | 1.1.0 | 8 skills | Brand guidelines, OG images, YouTube production, social post planning, UI/UX review, launch checks, handoffs and wolf-themed test URLs. | — |

## Documentation Site

Browse the catalog at **[mrdemonwolf.github.io/agent-den](https://mrdemonwolf.github.io/agent-den/)**: install commands for each tool, setup notes, and every skill. It rebuilds on every push to `main`.

```sh
npm install      # first time only
npm run dev      # live dev server
npm run build    # static site into _site/
npm test         # catalog consistency tests
npm run validate # Claude Code's marketplace and plugin validator
```

## How It Works

| File | Read by |
| ---- | ------- |
| `.claude-plugin/marketplace.json` | Claude Code (Codex can read it too) |
| `.agents/plugins/marketplace.json` | Codex and the ChatGPT desktop app |
| `plugins/<name>/` | Plugins that live in this repo (`plugin.json`, `.claude-plugin/plugin.json`, `skills/`) |
| `site.json` | Extra page info no marketplace format has a field for (Gemini install, setup notes) |

Plugins with their own repo (like `divi-mcp`) are referenced by Git URL and subfolder, the same way a Homebrew formula points at a release.

## Adding a Plugin

1. Add an entry to **both** marketplace files (same name, same order).
2. For an in-repo plugin, add `plugins/<name>/` with `plugin.json`, `.claude-plugin/plugin.json` and a `README.md`.
3. Run `npm test` and `npm run validate`.

## License

MIT © MrDemonWolf, Inc., except brand assets. The MrDemonWolf name, logos and mascot artwork are © 2026 MrDemonWolf, Inc., all rights reserved, and are not covered by the MIT license (see [LICENSE](LICENSE); request permission through the [contact page](https://www.mrdemonwolf.com/contact/)). Individual plugins carry their own license; see each plugin's page.
