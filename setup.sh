#!/usr/bin/env bash
# Link the skills and rules in this repo into Cursor (default) and/or Claude Code.
#   ./setup.sh            Cursor:      ~/.cursor/skills, ~/.cursor/rules
#   ./setup.sh --claude   Claude Code: ~/.claude/skills
#   ./setup.sh --all      both
# Re-run after `git pull`; links point at this repo, so updates apply automatically.
set -euo pipefail

REPO_DIR="$(cd "$(dirname "$0")" && pwd)"
TARGET="${1:---cursor}"

link_skills() {
  local dest="$1"
  mkdir -p "$dest"
  for skill in "$REPO_DIR"/skills/*/; do
    [[ -f "$skill/SKILL.md" ]] || continue
    local name
    name="$(basename "$skill")"
    ln -sfn "${skill%/}" "$dest/$name"
    echo "linked skill  $name -> $dest/$name"
  done
}

link_rules() {
  local dest="$1"
  mkdir -p "$dest"
  for rule in "$REPO_DIR"/rules/*.mdc; do
    [[ -f "$rule" ]] || continue
    ln -sfn "$rule" "$dest/$(basename "$rule")"
    echo "linked rule   $(basename "$rule") -> $dest"
  done
}

case "$TARGET" in
  --cursor) link_skills "$HOME/.cursor/skills"; link_rules "$HOME/.cursor/rules" ;;
  --claude) link_skills "$HOME/.claude/skills" ;;
  --all)    link_skills "$HOME/.cursor/skills"; link_rules "$HOME/.cursor/rules"; link_skills "$HOME/.claude/skills" ;;
  *) echo "usage: ./setup.sh [--cursor|--claude|--all]"; exit 2 ;;
esac

echo
echo "Done. Restart Cursor (or start a new Claude Code session) to pick up the skills."
