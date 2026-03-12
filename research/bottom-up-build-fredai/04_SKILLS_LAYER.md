# 04 — Skills Layer

## What is the Skills Layer?
Skills are reusable domain playbooks that guide model behavior for specific task types.

It is responsible for:
1. Discovering available skills from workspace/global directories
2. Matching user intent to relevant skill(s)
3. Injecting selected skill instructions into runtime context
4. Enforcing skill boundaries (only allowed tools, required steps)
5. Supporting modular updates without core runtime rewrites

In simple terms: this is the agent’s **specialized playbook system**.

---

## Why this step comes after Memory/Session
- Skills depend on stable context assembly.
- Memory adds continuity; skills add procedure quality and consistency.

Without this layer, behavior quality will be uneven and harder to scale across use cases.

---

## OpenClaw source code references for this step
Primary references:
1. `src/agents/skills.ts`
2. `src/agents/skills/workspace.ts`
3. `src/agents/skills/filter.ts`
4. `src/agents/skills/frontmatter.ts`
5. `src/agents/skills/config.ts`
6. `src/agents/skills/plugin-skills.ts`
7. `src/agents/system-prompt.ts`

Supplemental:
- `src/agents/tool-policy.ts` (skill-conditioned tool controls)
- `src/agents/skills.refresh.ts` (if refresh flow needed)

---

## FredAI adaptation goals
Required behavior:
1. Load skill metadata and content (`SKILL.md`).
2. Select skill by intent heuristics (phase-1 simple matcher).
3. Inject skill text into orchestration prompt context.
4. Respect skill-defined constraints (required tools/procedure).
5. Return trace metadata indicating which skill was applied.

---

## Step 5 implementation scope
Phase-1 should include:
1. Local filesystem skill discovery
2. Single-skill selection strategy (most specific match)
3. Skill instruction injection into model context
4. Basic conflict handling when multiple skills match
5. Skill-not-found fallback behavior

Out of scope for this step:
- skill marketplace auto-install
- weighted multi-skill composition engine
- cross-tenant shared skill registry

---

## Skill metadata contract (recommended)
Use frontmatter in `SKILL.md`:
```yaml
name: weather
description: Get current weather and forecast
triggers:
  - weather
  - forecast
required_tools:
  - web_fetch
priority: 70
```

Runtime-resolved structure:
```json
{
  "id": "weather",
  "path": "skills/weather/SKILL.md",
  "description": "...",
  "triggers": ["weather","forecast"],
  "requiredTools": ["web_fetch"],
  "priority": 70
}
```

---

## Skill selection policy (phase-1)
1. Exact trigger keyword match
2. Description semantic match (lightweight scoring)
3. Priority tie-break
4. If still tied, choose shortest scope/specific skill
5. If no confidence threshold met, do not inject any skill

---

## Prompt injection strategy
Context order recommendation:
1. Base system prompt
2. Session/memory context
3. Selected skill instructions
4. Current user turn

Why this order:
- Keeps global safety/identity first,
- then continuity,
- then task-specialized behavior.

---

## Observability requirements
Emit:
1. `skill_match_started`
2. `skill_selected`
3. `skill_skipped_no_confident_match`

Fields:
- sessionId/runId
- selectedSkillId
- score/confidence
- candidate list (debug mode only)

---

## Deliverable for Step 5
A skills subsystem that can:
- discover and parse skills,
- choose the best matching skill for a request,
- inject skill guidance into orchestration safely,
- log selection metadata for debugging.

---

## Step 5 acceptance tests
1. Skill keyword request -> correct skill selected.
2. Two possible matches -> higher priority/specificity chosen.
3. No relevant match -> no skill injected.
4. Broken skill frontmatter -> gracefully skipped with warning.
5. Required tool not available -> clear fallback behavior.
