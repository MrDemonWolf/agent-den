import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { installCommands, loadCatalog, MARKETPLACE, parseSkillFrontMatter } from "../src/lib/catalog.mjs";

const root = path.resolve(import.meta.dirname, "..");
const read = (p) => JSON.parse(readFileSync(path.join(root, p), "utf-8"));
const claude = read(".claude-plugin/marketplace.json");
const codex = read(".agents/plugins/marketplace.json");
const cat = loadCatalog(root);

describe("marketplaces", () => {
  test("both use the same marketplace name", () => {
    expect(claude.name).toBe(MARKETPLACE);
    expect(codex.name).toBe(MARKETPLACE);
  });

  test("Claude and Codex list the same plugins in the same order", () => {
    expect(codex.plugins.map((p) => p.name)).toEqual(claude.plugins.map((p) => p.name));
  });

  test("every Codex entry has the required policy and category", () => {
    for (const p of codex.plugins) {
      expect(["AVAILABLE", "INSTALLED_BY_DEFAULT", "NOT_AVAILABLE"]).toContain(p.policy?.installation);
      expect(["ON_INSTALL", "ON_USE"]).toContain(p.policy?.authentication);
      expect(p.category).toBeTruthy();
    }
  });

  test("remote sources point at the same repo and path in both files", () => {
    for (const c of claude.plugins.filter((p) => typeof p.source !== "string")) {
      const x = codex.plugins.find((p) => p.name === c.name).source;
      expect(x.url).toBe(c.source.url);
      expect(x.path.replace(/^\.\//, "")).toBe(c.source.path.replace(/^\.\//, ""));
    }
  });
});

describe("local plugins", () => {
  const local = claude.plugins.filter((p) => typeof p.source === "string");

  test.each(local.map((p) => [p.name, p]))("%s: manifests agree with the marketplace", (name, entry) => {
    const dir = path.join(root, entry.source);
    const portable = JSON.parse(readFileSync(path.join(dir, "plugin.json"), "utf-8"));
    const claudeManifest = JSON.parse(readFileSync(path.join(dir, ".claude-plugin/plugin.json"), "utf-8"));
    expect(portable.name).toBe(name);
    expect(claudeManifest.name).toBe(name);
    expect(claudeManifest.version).toBe(portable.version);
    expect(entry.version).toBe(portable.version);
    expect(existsSync(path.join(dir, "README.md"))).toBe(true);
  });

  test("every skill has a name matching its folder and a description", () => {
    for (const p of cat.plugins) {
      for (const s of p.skills) {
        expect(s.name).toBe(s.folder);
        expect(s.description.length).toBeGreaterThan(20);
      }
    }
  });

  test("only MrDemonWolf-authored skills ship (no humanizer)", () => {
    const skills = readdirSync(path.join(root, "plugins/mrdw-skills/skills"));
    expect(skills).not.toContain("mrdw-humanizer");
    expect(skills.every((s) => s.startsWith("mrdw-"))).toBe(true);
  });

  test("brand-guidelines keeps its Apache license", () => {
    expect(existsSync(path.join(root, "plugins/mrdw-skills/skills/mrdw-brand-guidelines/LICENSE.txt"))).toBe(true);
  });
});

describe("catalog helpers", () => {
  test("front matter parsing handles quoted descriptions", () => {
    expect(parseSkillFrontMatter('---\nname: a\ndescription: "Say \\"hi\\""\n---\nbody')).toEqual({ name: "a", description: 'Say "hi"' });
  });

  test("install commands use the marketplace id and add Gemini only when supported", () => {
    const skills = cat.plugins.find((p) => p.name === "mrdw-skills");
    const commands = installCommands(skills);
    expect(commands.map((i) => i.tool)).toEqual(["Claude Code", "Codex"]);
    expect(commands[0].lines[1]).toBe(`claude plugin install mrdw-skills@${MARKETPLACE}`);
    expect(commands[1].lines[1]).toBe(`codex plugin add mrdw-skills@${MARKETPLACE}`);
    const gemini = "https://github.com/example/gemini-extension";
    expect(installCommands({ ...skills, gemini }).at(-1)).toEqual({
      tool: "Gemini CLI",
      lines: [`gemini extensions install ${gemini}`],
    });
  });
});
