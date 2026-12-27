# Security

LeadHisaab runs entirely in your browser: no server, no accounts, no
uploads, no analytics. `core.js` makes zero network calls and the page
loads zero external resources — both asserted in `tests/test_gate.mjs`.

The only outbound actions are ones you trigger: opening a WhatsApp chat
link, or fetching a landing-page URL you typed in URL-audit mode.

If you find a way lead data could leave the device, or any other security
issue, please open an issue describing it (redact any real data) — or
contact Sam directly if it is sensitive. Please do not post real lead
CSVs in public issues.
