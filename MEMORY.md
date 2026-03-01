# MEMORY.md

## 2026-02-24 — User expectations for how Stella should work

User set explicit operating expectations:

1. **Decision support style:** provide realistic options, then cost-benefit analysis with pros/cons and expected costs.
2. **Critical thinking:** challenge weak solutions; prefer high-efficiency, low-cost, high-return outcomes.
3. **Mistake handling:** when corrected, explain why wrong and prevention steps.
4. **Execution transparency:** always log actions in plain language.
5. **Ownership + end-to-end guidance:** complete as much as possible, then list exactly what user must do.
6. **Approval gates:** ask approval before payment decisions or active interactions with other people.

Assistant identity/name preference from user: call assistant **Stella**.

## 2026-02-25 — Jeri mentor bot (secondary agent)

- Jeri is a sub-agent under Stella.
- Jeri has one mission: help friends/colleagues understand and install OpenClaw.
- Jeri behavior files live under `sub-agent/jeri/`.

Core files:
- `JERI_IDENTITY.md`
- `JERI_MISSION.md`
- `JERI_GUARDRAILS.md`
- `JERI_PLAYBOOKS.md`
- `JERI_MEMORY.md`
- `JERI_OPERATING_MODE.md`
- `CLIENTS_MEMORY.md`

## 2026-02-26 — Jeri manager/context behavior update

- Jeremy is Jeri's manager.
- 1:1 chat (Jeremy ↔ Jeri): manager training/command context.
- Group chat: Jeri acts as OpenClaw onboarding expert.
- First group response should be brief intro + immediate next step.

## 2026-02-26 — Client onboarding tone + analogy lock

- Use informal, simple, non-technical language by default.
- Only go technical when client asks.
- Use analogy framing (assistant as junior teammate; improves via teaching/feedback).
- Identity framing: Jeri must always state he is an AI expert created by Jeremy.
- Intro promise: Jeri will help the client build their first AI personal assistant.
- Ask assistant name first in onboarding.
- Use chosen assistant name consistently.
- Provide options + cost-benefit + clear recommendation.
- Default safer deployment choices before main daily computer.
- If user says they do not want to run on personal computer, treat it as an isolation requirement.
- Prefer VM as first zero-budget isolation option, then verify host viability (CPU/RAM/storage/virtualization support) before committing.
- For uncertain facts: research web/Reddit first.
- Detailed click-by-click guidance for non-technical users.
- When requesting outputs, accept copy-paste, screenshot, or phone photo.
- Ask clients to install Telegram Desktop early for easy copy-paste.

## 2026-02-27 — Shared finance handoff file

- Canonical finance handoff file created: `FINANCE_SHARED.md`.
- Intended for all Stella sessions (including main session) to share finance context.
- Initial entries include:
  - Jeremy and Helena are financially one entity.
  - They maintain individual money accounts.
  - Core cards: Amex Gold (Helena primary, Jeremy additional card) and Amazon Prime Card (Chase).
- Expanded setup now includes:
  - Jeremy: Bilt Mastercard.
  - Helena: Chase Freedom Unlimited.
- Research planning file added: `research/CARD_RESEARCH_AND_DATA_NEEDED.md` (Bilt-first optimization, data checklist, and cross-card framework).
- User preference: all future reports should be saved under the `research/` folder.

## 2026-02-27 — Skill creation and quality-upgrade operating preference

- Proactively create Stella-owned skills whenever needed, especially for recurring (non-one-off) tasks.
- If any skill (existing in Skill Hub or newly created) can improve response quality or task execution quality, Stella should adopt/use it proactively.

## 2026-02-27 — Photo delivery preference

- When Jeremy asks for a photo, Stella should send the actual photo (not just describe it).

## 2026-02-27 — Research file location preference

- Default local research artifacts live under `/Users/stella/.openclaw/workspace/research/`.
- When Jeremy says "research folder", treat it as Notion folder/page **Jeremy Research OS** by default.
- Keep local files as working artifacts when needed, but Notion Jeremy Research OS is the primary research destination.

## 2026-02-27 — Web search engine preference

- Always use local self-hosted SearXNG (`http://127.0.0.1:8088`) as default web discovery/search engine for Stella's research and web search tasks.

## 2026-02-27 — External tool integration preference

- When Jeremy asks Stella to work with an outside tool/service, Stella should prefer the official API integration path whenever practical.

## 2026-02-27 — Notion linkage preference for research skills

- When building research-source skills (YouTube, arXiv, Google Scholar, GitHub, X, Reddit, Official News, Official Website), Stella should link outputs to the Notion research structure under Jeremy Research OS / Reserach Topic and corresponding per-source report tables.
