# Deep Research Workflow — Draft v1

## Purpose
A high-quality workflow for running deep research, especially with agentic AI.

## Trigger
Use this workflow when Jeremy asks for:
- deep research
- agentic deep research

## Output Location Rule
- Root: `/Users/stella/.openclaw/workspace/research/`
- Topic folder: `/Users/stella/.openclaw/workspace/research/<topic-slug>/`
- Save all artifacts there (notes, sources, drafts, final report).

## Workflow Stages

### 1) Scope Lock
- Define exact research question(s).
- Explicitly lock the **actor/model**: manual, AI-assisted, or **agentic AI**.
- Define success criteria (what counts as a good answer).
- Define constraints (budget, region, timeframe, risk tolerance).
- Confirm assumptions and out-of-scope.

Deliverable:
- `00_scope.md`

### 2) Source Plan (Ordered)
Use this default source order:

1. **Creator/community sources first**
   - YouTube
   - Reddit
   - Blogs/newsletters
   - Collect broad viewpoints and practical heuristics.

2. **Primary sources second**
   - Trace each important creator claim back to the original source.
   - Mark claim status: verified / partial / conflicting / unsupported.

3. **Official sources third**
   - For company/product topics, include official docs/pages as mandatory validation.
   - Example: Amex topic -> official Amex site/docs/terms.

4. **Academic layer only when requested**
   - Add arXiv / Google Scholar only if Jeremy requests technical/academic/innovative depth.

Also include:
- source reliability notes
- likely bias notes
- no single-source dependency

Deliverable:
- `01_source_plan.md`

### 3) Evidence Collection
- Collect in structured format.
- Capture quote/snippet + URL + timestamp + relevance.
- Track contradictory evidence explicitly.
- Track primary-source mapping for major claims.

Deliverable:
- `02_evidence_table.md`

### 4) Synthesis
- Group evidence by themes.
- Identify consensus vs disagreement.
- Extract key drivers, risks, and uncertainties.

Deliverable:
- `03_synthesis.md`

### 5) Critical Review (Quality Gate)
- Challenge weak logic and unsupported jumps.
- Check missing counterarguments.
- Check whether evidence quality supports conclusion strength.
- If weak, return to Stage 2/3.

Deliverable:
- `04_critical_review.md`

### 6) Decision Output
- Provide multiple realistic options.
- For each option: pros, cons, expected cost (money + time + compute/energy).
- Give a clear recommendation and why.
- State confidence level and unresolved unknowns.

Deliverable:
- `05_final_report.md`

## Quality Standards
- No single-result conclusion unless topic is truly binary.
- Minimum 3 independent sources for non-trivial claims.
- Every high-impact claim should be verified against primary and/or official source.
- Mark uncertainty clearly; do not overstate confidence.
- Separate facts, inference, and opinion.

## Communication Style
- Plain language first.
- Technical depth only when asked.
- Keep reports scannable (sections + bullets).

## Access Rule
If required access/tools are missing, notify Jeremy immediately after instruction so setup can be done first.

## Future Automation Hooks
Potential later upgrades:
- reusable evidence table template
- source scoring rubric
- contradiction detector
- auto report pack generator
- agent role templates (planner/researcher/verifier/critic)
