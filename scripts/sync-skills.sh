#!/usr/bin/env bash
# Copy the curated MrDemonWolf skills into plugins/mrdw-skills/skills/.
# Source of truth: the agent-skills packages in cli-ai-conversations
# (mrdemonwolf/agent-skills/packages/claude/*.zip). Never edit the copies here.
#   scripts/sync-skills.sh [path-to-agent-skills]
set -euo pipefail
cd "$(dirname "$0")/.."
SRC=${1:-../cli-ai-conversations/mrdemonwolf/agent-skills}
PKG="$SRC/packages/claude"
[[ -d $PKG ]] || { echo "No skill packages at $PKG" >&2; exit 1; }

# Only skills MrDemonWolf wrote. mrdw-humanizer is Siqi Chen's (MIT) and stays out.
SKILLS=(mrdw-brand-guidelines mrdw-handoff mrdw-launch-check mrdw-og-image mrdw-random-wolf-url mrdw-social-post-planner mrdw-uiux-review mrdw-youtube-producer)

OUT=plugins/mrdw-skills/skills
rm -rf "$OUT" && mkdir -p "$OUT"
for s in "${SKILLS[@]}"; do
  unzip -q "$PKG/$s.zip" -d "$OUT"
  [[ -f "$OUT/$s/SKILL.md" ]] || { echo "$s.zip has no $s/SKILL.md" >&2; exit 1; }
done
echo "Synced ${#SKILLS[@]} skills into $OUT"
