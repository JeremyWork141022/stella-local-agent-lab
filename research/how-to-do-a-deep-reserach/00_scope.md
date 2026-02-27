# 00_scope — Scope Lock

## Topic
How to use **agentic AI** to perform deep research with high quality and repeatability.

## Primary Research Question
What is the most effective workflow for using agentic AI systems to execute deep research end-to-end (planning, search, verification, synthesis, and decision output)?

## Sub-Questions
1. What architecture works best for agentic deep research (single agent vs multi-agent with planner/researcher/critic roles)?
2. What are the mandatory stages for agentic deep research from scope lock to final report?
3. How should agents use sources in order (creator/community -> primary -> official), and when should academic sources be added?
4. What verification protocol should agents follow to avoid hallucination and weak sourcing?
5. What quality gates should be applied before conclusions are accepted?
6. What failure patterns are common in agentic research (over-reliance on one source, shallow synthesis, fake certainty), and how are they prevented?
7. What practical templates/checklists/policies should Stella use by default for future deep-research tasks?

## Decision Goal
Produce a reusable operating framework so Stella can run high-quality **agentic** deep research (not generic manual research), with auditable evidence and stronger decisions.

## Success Criteria (Pass/Fail)
- Defines an end-to-end **agentic** workflow with clear stages and deliverables.
- Includes explicit source-ordering policy and verification protocol.
- Enforces evidence traceability (claim -> source -> primary/official confirmation -> conclusion).
- Distinguishes fact, inference, and recommendation clearly.
- Includes reusable templates/checklists for repeated use across topics.

## Constraints (Current)
- Budget: prefer no required paid tools for baseline workflow.
- Region: global/general unless topic requires regional specificity.
- Timeframe: practical workflow usable immediately; note upgrades for deeper runs.
- Risk tolerance: low tolerance for hallucination, unsupported claims, and overconfident conclusions.

## Assumptions
- "Agentic AI" means an AI workflow with explicit multi-step planning and execution logic, not one-shot summarization.
- Research output must be decision-grade and auditable.
- Method quality and reliability are prioritized over speed.

## Out of Scope (for this test run)
- Building full production infrastructure/orchestration for autonomous agents.
- Domain-specific legal/compliance deep dive for one vertical.

## Deliverable for Stage 1
Scope is locked for test run topic: **how to use agentic AI to do deep research**.
