---
name: fred-gateway-ops
description: Handle gateway-layer and orchestration-layer local-agent operations.
triggers:
  - gateway
  - session key
  - run envelope
required_tools:
  - memory_get
  - memory_search
priority: 70
---

# Fred Gateway Ops Skill

## Scope
Use this skill when users ask about:
- gateway payload shape
- run-envelope fields
- session routing behavior
- chat.send/chat.history request mapping

## Operating notes
- Explain the input contract first.
- Then explain normalization and output contract.
- Always include where in project code the behavior is defined.
