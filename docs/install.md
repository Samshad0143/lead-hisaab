# Install

## Web tool (primary)

Open `index.html` in any modern browser — from the GitHub Pages site or
straight from disk (`file://` works, fully offline). No build, no account.

## Agent skill (second surface)

LeadHisaab ships as an Agent Skill so Claude Code, Codex, Cursor, Gemini CLI
and OpenCode can run the same verification on local CSV files. The installer
is Python standard library only and copies files locally — no network.

```bash
python3 scripts/install.py --agent claude            # project scope (cwd)
python3 scripts/install.py --agent codex --personal  # personal scope
python3 scripts/install.py --agent cursor --target /path/to/project
python3 scripts/install.py --agent gemini --dry-run  # show paths only
python3 scripts/install.py --agent opencode
```

| Agent    | Project scope                     | Personal scope                     |
|----------|-----------------------------------|------------------------------------|
| claude   | `.claude/skills/lead-hisaab/`     | `~/.claude/skills/lead-hisaab/`    |
| codex    | `.agents/skills/lead-hisaab/`     | `~/.agents/skills/lead-hisaab/`    |
| cursor   | `.cursor/skills/lead-hisaab/`     | `~/.cursor/skills/lead-hisaab/`    |
| gemini   | `.gemini/skills/lead-hisaab/`     | `~/.gemini/skills/lead-hisaab/`    |
| opencode | `.opencode/skills/lead-hisaab/`   | `~/.config/opencode/skills/lead-hisaab/` |

Then ask your agent: *"Use lead-hisaab to reconcile meta.csv against
crm.csv and give me the client report."*

## Headless core

`core.js` needs no install: `require('./core.js')` in Node, or load it in a
page and use `window.LeadHisaab`. Zero dependencies, zero network calls.

## MCP?

Deliberately not in v0.1. The audience is agencies and marketers, not MCP
clients; the web tool plus agent skill cover the real surfaces without
shipping a server nobody asked for. If demand shows up in issues, it can be
added as a thin stdlib wrapper over `core.js` later.
