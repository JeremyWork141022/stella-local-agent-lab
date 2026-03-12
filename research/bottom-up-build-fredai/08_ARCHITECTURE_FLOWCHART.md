# 08 — Local FredAI Agent Architecture Flowchart

## Objective
Convert the bottom-up implementation plan into a single architecture flowchart that makes one thing explicit:
- **Exactly what goes into FredAI**
- **Exactly what comes out of FredAI**

---

## High-level architecture (Layer Pipeline)

```mermaid
flowchart TD
    U[User / Channel\nCLI • Local Web • Teams(phase-2)] --> G[1) Gateway Shell\nSession resolve • Request normalize • Health]

    G --> O[2) Orchestration Core\nRun loop • Context build • Tool loop • Retry]

    O --> M[3) Memory + Session\nTranscript • MEMORY.md • Retrieval • Compaction]
    M --> O

    O --> S[4) Skills Layer\nSkill match • SKILL.md inject]
    S --> O

    O --> T[5) Tool Runtime\nread/write/exec/process\nPolicy • Boundary • Timeout]
    T --> O

    O --> F[6) FredAI Adapter\nAuth • Schema map • Capability map\nError normalization]

    F --> API[(FredAI API)]
    API --> F

    O --> C[7) Scheduler / Cron\nRecurring jobs • Retry • Run logs]
    C --> O

    O --> D[8) Delivery + Multi-user Control\nReply route • Isolation • Idempotent send]
    D --> U
```

---

## FredAI boundary contract (exact in/out)

### ✅ What goes **INTO FredAI**
From `Orchestration -> FredAI Adapter -> FredAI API`:

1. **Model call envelope**
   - `model`
   - `messages[]` (system + memory snippets + skill guidance + user turn + prior tool results)
   - `tools[]` (function schemas available this turn)
   - generation params (`temperature`, `max_tokens`, etc.)
   - tracing metadata (`sessionId`, `runId`, request IDs)

2. **Auth + routing headers**
   - bearer/token headers from service identity
   - required enterprise/FredAI headers
   - optional capability/rag headers (when enabled)

3. **Optional retrieval hints (if RAG path used)**
   - index reference (e.g., `x-rag-index`)
   - retrieval controls (e.g., `k`, filters)

> Important: **No direct local filesystem execution is sent into FredAI.**
> FredAI receives instructions/context and decides responses/tool-calls; local runtime executes tools.

---

### ✅ What comes **OUT OF FredAI**
From `FredAI API -> FredAI Adapter -> Orchestration`:

1. **Assistant response payload**
   - text/content blocks
   - optional structured output

2. **Tool call intents**
   - function name
   - JSON arguments
   - call IDs (for roundtrip mapping)

3. **Usage + response metadata**
   - token usage (input/output)
   - model/response IDs
   - latency and provider metadata where available

4. **Provider errors/status**
   - `401/403/429/5xx` and response body
   - retry hints / headers (e.g., `Retry-After`)

> Important: **Tool results are produced locally** (Tool Runtime) and then passed back to FredAI as message context in the next turn.

---

## Sequence flow (with explicit FredAI boundary)

```mermaid
sequenceDiagram
    participant User as User/Channel
    participant Gateway as Gateway Shell
    participant Orch as Orchestration
    participant Mem as Memory+Session
    participant Skill as Skills
    participant Tool as Tool Runtime
    participant Adapter as FredAI Adapter
    participant FredAI as FredAI API
    participant Delivery as Delivery Layer

    User->>Gateway: inbound request
    Gateway->>Orch: normalized request + session

    Orch->>Mem: load transcript + memory snippets
    Mem-->>Orch: context blocks

    Orch->>Skill: select matching skill
    Skill-->>Orch: skill instructions

    Note over Orch,Adapter: Build model payload
    Orch->>Adapter: model/messages/tools/params + run metadata
    Adapter->>FredAI: authenticated API request

    FredAI-->>Adapter: assistant text and/or tool_calls
    Adapter-->>Orch: canonical response

    alt tool_calls returned
        Orch->>Tool: execute tool call (local)
        Tool-->>Orch: normalized tool result/error
        Orch->>Adapter: next-turn payload with tool results
        Adapter->>FredAI: follow-up call
        FredAI-->>Adapter: final assistant response
        Adapter-->>Orch: canonical final
    end

    Orch->>Delivery: final response envelope + run meta
    Delivery->>User: routed reply

    Orch->>Mem: persist transcript/events
```

---

## Runtime control surfaces

1. **Local-only execution surface**
   - Tool runtime (`read/write/exec/process`)
   - Memory/session storage
   - Scheduler

2. **FredAI external dependency surface**
   - LLM inference
   - tool-call intent generation
   - usage/error metadata

3. **Security split**
   - Local runtime enforces filesystem/exec policy
   - FredAI adapter enforces auth/schema/error normalization

---

## Implementation mapping to your bottom-up steps

- Step 1: Gateway shell
- Step 2: Orchestration core
- Step 3: Tool runtime
- Step 4: Memory/session
- Step 5: Skills
- Step 6: FredAI adapter
- Step 7: Scheduler/cron
- Step 8: Delivery + multi-user controls

This flowchart is the consolidated architecture view of those 8 steps.
