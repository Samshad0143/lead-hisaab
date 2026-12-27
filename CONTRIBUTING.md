# Contributing

Found a case it gets wrong? Open an issue or send a pull request.

The most useful contribution is a **redacted CSV pair** (Meta + CRM) that
LeadHisaab reconciles wrongly — replace real names/numbers with invented
ones that keep the same shape (formats, prefixes, mangling).

## Ground rules

- Identity stays phone-number-only. No name/email similarity merging.
- `core.js` stays dependency-free, DOM-free and network-free.
- Honest claims only: no invented rates, no junk hype.
- Never commit real lead data (see `.gitignore`).

## Develop

```bash
python3 scripts/build_web.py   # rebuild index.html after core/template changes
node tests/test_gate.mjs       # must stay ALL PASS: 40/40 planted, 0 false merges
```

Add a planted case to `samples/` + `samples/truth.json` (or a fixture to
`fixtures/`) with every logic change.
