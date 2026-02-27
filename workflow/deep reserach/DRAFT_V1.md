# Deep Research Workflow — Draft v1

## Purpose
A flexible, high-quality research workflow for any topic. Not a fixed script.

## Trigger
Use this workflow when Jeremy asks for:
- deep research
- comparison/analysis with evidence
- decision support requiring source-backed conclusions

## Output Location Rule
- Root: `/Users/stella/.openclaw/workspace/research/`
- Topic folder: `/Users/stella/.openclaw/workspace/research/topics/<topic-slug>/`
- Save all artifacts there (notes, sources, drafts, final report).

## Workflow Stages

### 1) Scope Lock
- Define exact research question(s)
- Define success criteria (what counts as a good answer)
- Define constraints (budget, region, timeframe, risk tolerance)
- Confirm assumptions

Deliverable:
- `00_scope.md`

### 2) Source Plan
- Build source mix (official docs, primary sources, reputable secondary sources)
- Avoid single-source dependency
- Note source reliability and likely bias

Deliverable:
- `01_source_plan.md`

### 3) Evidence Collection
- Collect findings in structured format
- Capture quote/snippet + URL + timestamp + relevance
- Track conflicting claims explicitly

Deliverable:
- `02_evidence_table.md`

### 4) Synthesis
- Group evidence by themes
- Identify consensus vs disagreement
- Extract key drivers, risks, and uncertainties

Deliverable:
- `03_synthesis.md`

### 5) Critical Review (Quality Gate)
- Challenge weak logic
- Check missing counterarguments
- Check if evidence quality supports conclusion strength
- If weak -> return to Stage 2/3

Deliverable:
- `04_critical_review.md`

### 6) Decision Output
- Provide options (multiple realistic paths)
- For each option: pros, cons, expected cost (money + time + compute/energy)
- Clear recommendation + why
- Explicit confidence level and unresolved unknowns

Deliverable:
- `05_final_report.md`

## Quality Standards
- No single-result conclusion unless topic is truly binary.
- Minimum 3 independent sources for non-trivial claims.
- Mark uncertainty clearly; do not overstate confidence.
- Separate facts, inference, and opinion.

## Communication Style
- Plain language first.
- Technical depth only when asked.
- Keep reports scannable (sections + bullets).

## Future Automation Hooks
Potential later upgrades:
- reusable evidence table template
- source scoring rubric
- contradiction detector
- auto report pack generator
