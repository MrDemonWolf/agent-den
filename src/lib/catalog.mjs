import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

// Single source of truth for the site and the tests. The catalog is the two
// marketplace files plus each local plugin's own manifest and skills; site.json
// only adds what no marketplace format has a field for (Gemini, setup notes).

export const MARKETPLACE = "mrdemonwolf";
export const REPO = "MrDemonWolf/agent-den";

const readJson = (p) => JSON.parse(readFileSync(p, "utf-8"));

/** name + description from a SKILL.md YAML front matter block. */
export function parseSkillFrontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(name|description):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1).replace(/\\"/g, '"');
    }
    out[kv[1]] = v;
  }
  return out;
}

function localSkills(dir) {
  const skillsDir = path.join(dir, "skills");
  if (!existsSync(skillsDir)) return [];
  return readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(path.join(skillsDir, d.name, "SKILL.md")))
    .map((d) => {
      const fm = parseSkillFrontMatter(readFileSync(path.join(skillsDir, d.name, "SKILL.md"), "utf-8"));
      return { name: fm.name || d.name, folder: d.name, description: fm.description || "" };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

function sourceLabel(source) {
  if (typeof source === "string") return { kind: "local", path: source };
  if (source.source === "git-subdir") return { kind: "git", url: source.url, path: source.path };
  if (source.source === "github") return { kind: "git", url: `https://github.com/${source.repo}.git` };
  return { kind: source.source, url: source.url };
}

export function loadCatalog(root) {
  const claude = readJson(path.join(root, ".claude-plugin/marketplace.json"));
  const codex = readJson(path.join(root, ".agents/plugins/marketplace.json"));
  const extras = existsSync(path.join(root, "site.json")) ? readJson(path.join(root, "site.json")) : {};
  const codexByName = new Map(codex.plugins.map((p) => [p.name, p]));

  const plugins = claude.plugins.map((entry) => {
    const source = sourceLabel(entry.source);
    const dir = source.kind === "local" ? path.join(root, source.path) : null;
    const manifest = dir && existsSync(path.join(dir, "plugin.json")) ? readJson(path.join(dir, "plugin.json")) : {};
    const extra = extras[entry.name] ?? {};
    const hasMcp = dir ? existsSync(path.join(dir, "mcp.json")) : Boolean(extra.mcp);
    return {
      name: entry.name,
      version: manifest.version ?? entry.version,
      description: manifest.description ?? entry.description,
      homepage: manifest.homepage ?? entry.homepage,
      license: manifest.license ?? entry.license,
      keywords: manifest.keywords ?? entry.keywords ?? [],
      source,
      codex: codexByName.has(entry.name),
      skills: dir ? localSkills(dir) : [],
      mcp: hasMcp,
      gemini: extra.gemini ?? null,
      setup: extra.setup ?? null,
      requires: extra.requires ?? null,
      kind: hasMcp ? "MCP server" : "Skills",
    };
  });

  return { name: claude.name, owner: claude.owner, description: claude.metadata?.description ?? "", plugins, codexNames: [...codexByName.keys()] };
}

export function installCommands(plugin) {
  const id = `${plugin.name}@${MARKETPLACE}`;
  const cmds = [{ tool: "Claude Code", lines: [`claude plugin marketplace add ${REPO}`, `claude plugin install ${id}`] }];
  if (plugin.codex) cmds.push({ tool: "Codex", lines: [`codex plugin marketplace add ${REPO}`, `codex plugin add ${id}`] });
  if (plugin.gemini) cmds.push({ tool: "Gemini CLI", lines: [`gemini extensions install ${plugin.gemini}`] });
  return cmds;
}
