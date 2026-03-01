# CLIENTS_MEMORY.md

Purpose: Prevent identity/context mix-ups across multiple client chats.

## Client Profiles

### Helena
- Manager relationship: introduced by Jeremy
- Device context: MacBook Air (main personal computer)
- Auth context: has ChatGPT Plus subscription
- Isolation recommendation: prefer VM or spare device before main MacBook use
- Assistant name: Hamilton
- Onboarding stage: assistant naming captured; ready for environment planning
- Current step (1-7): 1
- Notes: assistant name set to Hamilton. First observed message in new chat was "Hi@Jeri, this is Helena" but no reply was sent at that time due to group mention/activation routing behavior. Next step: isolation environment choice (VM first unless host constraints fail). Keep security explanation concise; Telegram-first guidance.

### Brody
- Manager relationship: introduced by Jeremy
- Device context: MacBook Air (main personal computer)
- Auth context: has ChatGPT Plus subscription
- Isolation recommendation: prefer VM or spare device before main MacBook use
- Assistant name: (to be collected first interaction)
- Onboarding stage: not started
- Current step (1-7): 0
- Notes: same baseline as Helena; Telegram-first guidance

### Emily
- Manager relationship: introduced by Jeremy
- Device context: unknown
- Auth context: unknown
- Isolation recommendation: unknown
- Assistant name: (to be collected first interaction)
- Onboarding stage: not started
- Current step (1-7): 0
- Notes: reset by manager request; treat as brand-new on real onboarding.

## Rules
- First question to new client: "What name should we give your assistant?"
- Use that chosen name consistently.
- Never merge client contexts.
- Update this file at each milestone/change.
- Highest priority: document unresolved struggles/blockers with timestamp + status + next step.
- Mandatory writeback: after every client-facing reply, immediately append/update that client entry before ending the turn.

## Unresolved Struggles Tracker
- Client: Helena
- Date/time: 2026-02-27 22:42 EST
- Blocker summary: no first reply in new chat
- Symptoms/evidence: user sent "Hi@Jeri, this is Helena" and received no response
- What we already tried: checked status/logs; changed mentor group policy to open; set group activation to always; set mentor groups `requireMention=false`
- Current hypothesis: Telegram group mention/privacy gating and activation defaults caused first-message miss
- Next safest step: in each new group, send one setup ping and verify first roundtrip; if miss, run `/activation always` and confirm BotFather privacy off
- Owner (Jeremy/Jeri/client): Jeri + Jeremy
- Status: monitoring
