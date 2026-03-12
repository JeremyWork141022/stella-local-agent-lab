# 02 — Tool Runtime Layer

## What is the Tool Runtime Layer?
Tool runtime is the execution plane for all non-model actions.

It is responsible for:
1. Registering tools and schemas
2. Validating tool-call inputs
3. Enforcing policy (allow/deny, path boundaries, safe commands)
4. Executing tools (`read`, `write`, `exec`, `process`, etc.)
5. Normalizing outputs/errors into orchestration-friendly payloads
6. Recording traces for audit/debug

In simple terms: this is the **hands and guardrails** of the agent.

---

## Why this step comes after Orchestration
- Orchestration decides *what to do*.
- Tool runtime performs *how to do it safely*.

You can mock/stub tools while building orchestration, then swap in the real runtime once the run loop is stable.

---

## OpenClaw source code references for this step
Primary references:
1. `src/agents/openclaw-tools.ts`
2. `src/agents/pi-tools.ts`
3. `src/agents/pi-tools.policy.ts`
4. `src/agents/tool-policy.ts`
5. `src/agents/tool-policy-pipeline.ts`
6. `src/agents/tools/agent-step.ts`
7. `src/agents/tools/common.ts`
8. `src/agents/bash-tools.exec.ts`
9. `src/agents/bash-tools.process.ts`
10. `src/agents/pi-tools.read.ts`
11. `src/media/server.ts` (for file/media boundaries if needed)
12. `src/infra/exec-safe-bin-policy.ts`

Supplemental references:
- `src/agents/tool-result-truncation.ts` (output size controls)
- `src/infra/system-run-command.ts` (execution safety semantics)

---

## FredAI adaptation goals
Tool runtime should be provider-independent (FredAI is upstream model).

Required behavior:
1. Accept tool call request from orchestration in a stable envelope.
2. Resolve tool name -> local executor.
3. Validate input schema and reject malformed calls.
4. Enforce workspace boundary and command policy.
5. Execute tool with timeout and cancellation support.
6. Convert tool outputs into normalized, bounded-size text/json blocks.
7. Return tool result blocks back to orchestration.
8. Emit typed error category when failures happen.

---

## Recommended execution contract (stable DTOs)

### ToolCallRequest
```json
{
  "callId": "uuid",
  "tool": "read|write|exec|process|...",
  "input": {},
  "sessionId": "string",
  "runId": "string",
  "policyContext": {
    "workspaceRoot": "string",
    "allowExec": true,
    "safeBins": ["node","python","git"],
    "maxOutputBytes": 200000
  }
}
```

### ToolCallResult
```json
{
  "callId": "uuid",
  "ok": true,
  "tool": "read",
  "output": {
    "type": "text|json|mixed",
    "content": "...",
    "truncated": false
  },
  "usage": {
    "durationMs": 42,
    "outputBytes": 1200
  },
  "error": null
}
```

### ToolCallError (normalized)
```json
{
  "callId": "uuid",
  "ok": false,
  "category": "validation|policy|timeout|runtime|not_found",
  "code": "TOOL_TIMEOUT",
  "message": "Tool execution timed out",
  "retryable": false
}
```

---

## Step 3 implementation scope
Phase-1 tool runtime should include:
1. Core tools only:
   - `read`
   - `write`
   - `exec`
   - `process`
2. Input validation + schema mismatch errors
3. File path boundary enforcement to workspace
4. Exec safe-bin allowlist and timeout
5. Output truncation + redaction hooks
6. Structured audit logs (tool start/end/error)

Out of scope for this step:
- browser/canvas/nodes tools
- cross-channel message actions
- dynamic plugin tool loading (can be later)

---

## Policy baseline (minimum viable safety)
1. **File system guardrails**
   - deny path traversal outside workspace
   - deny hidden sensitive roots by default
2. **Exec guardrails**
   - allowlist binaries first
   - max wall timeout + kill on expiry
   - explicit elevated mode off by default
3. **Output guardrails**
   - max bytes/lines
   - redact obvious secrets patterns
4. **Rate guardrails**
   - cap number of tool calls per run
   - cap concurrent exec sessions

---

## Failure taxonomy (must normalize)
- `VALIDATION_ERROR`
- `POLICY_DENIED`
- `TOOL_NOT_FOUND`
- `EXEC_TIMEOUT`
- `EXEC_NONZERO_EXIT`
- `FS_BOUNDARY_VIOLATION`
- `RUNTIME_EXCEPTION`

Each should include:
- machine code
- user-safe summary
- retryability flag

---

## Observability requirements
Log at least:
1. `tool_call_started`
2. `tool_call_completed`
3. `tool_call_failed`

Suggested dimensions:
- runId/sessionId
- tool name
- durationMs
- truncated output boolean
- policy decision source

---

## Deliverable for Step 3
A tool runtime module that can:
- execute core tools safely,
- enforce boundary/policy controls,
- return normalized outputs/errors,
- integrate with orchestration tool-call loop with stable contracts.

---

## Step 3 acceptance tests
1. Read file inside workspace -> success.
2. Read file outside workspace -> policy denied.
3. Exec allowed command -> success.
4. Exec disallowed command -> policy denied.
5. Exec long-running command -> timeout + normalized error.
6. Oversized output -> truncated with indicator.
7. Unknown tool name -> not_found normalized error.
