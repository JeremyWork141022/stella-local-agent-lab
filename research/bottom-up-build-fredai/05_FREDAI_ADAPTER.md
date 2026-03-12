# 05 — Model/Auth Layer (FredAI Adapter)

## What is the FredAI Adapter Layer?
This layer isolates all FredAI-specific API/auth/model semantics from the orchestration core.

It is responsible for:
1. Authentication token lifecycle
2. Model capability discovery and caching
3. Request/response schema translation
4. Provider error normalization
5. Rate-limit/backoff interpretation
6. Structured call telemetry

In simple terms: this is the **compatibility bridge** between your runtime and FredAI.

---

## Why this step comes after core runtime layers
- By now you already have a provider-agnostic orchestration + tools + memory + skills foundation.
- Adapter layer plugs FredAI into that stable contract with minimal ripple effects.

This keeps future provider swaps/fallbacks possible.

---

## OpenClaw source code references for this step
Primary references:
1. `src/agents/pi-embedded-runner/run/payloads.ts`
2. `src/agents/pi-embedded-runner/run/params.ts`
3. `src/agents/pi-embedded-runner/model.ts`
4. `src/gateway/openai-http.ts`
5. `src/gateway/openresponses-http.ts`
6. `src/agents/failover-error.ts`
7. `src/agents/model-compat.ts`
8. `src/agents/model-fallback.ts`
9. `src/providers/*` (schema/provider quirks)

---

## FredAI adaptation goals
Required behavior:
1. Encapsulate endpoint paths and auth headers.
2. Support OpenAI-compatible request shape where possible.
3. Translate divergences to internal canonical format.
4. Normalize FredAI errors into retry policy classes.
5. Track model capabilities (tools, image, limits).
6. Provide deterministic adapter interface to orchestration.

---

## Adapter interface contract (recommended)

### `callModel(request)`
Input:
```json
{
  "model": "string",
  "messages": [],
  "tools": [],
  "temperature": 0.2,
  "stream": false,
  "metadata": {"runId":"..."}
}
```

Output (canonical):
```json
{
  "id": "provider-response-id",
  "assistant": {
    "text": "...",
    "toolCalls": []
  },
  "usage": {
    "inputTokens": 1200,
    "outputTokens": 350
  },
  "raw": {}
}
```

### `getCapabilities(model)`
```json
{
  "tools": true,
  "images": false,
  "maxContext": 128000,
  "structuredOutput": true
}
```

---

## Auth flow requirements
1. Non-human service identity support
2. Token fetch + refresh before expiry
3. Rotation-safe credential loading
4. 401 -> immediate refresh attempt once
5. Repeated 401/403 -> hard fail with escalation flag

---

## Error normalization matrix
At minimum:
- `401` -> `AUTH_EXPIRED` (non-retry until refresh)
- `403` -> `AUTH_FORBIDDEN` (non-retry)
- `429` -> `RATE_LIMITED` (retryable with backoff)
- `5xx` -> `PROVIDER_UNAVAILABLE` (retryable)
- timeout/network -> `TRANSIENT_NETWORK` (retryable)
- schema mismatch -> `PROVIDER_SCHEMA_ERROR` (non-retry, adapter bug/contract drift)

---

## Retry/backoff policy baseline
1. Retry only retryable classes.
2. Exponential backoff with jitter.
3. Respect `Retry-After` header when provided.
4. Max attempt cap + total run timeout budget.
5. Emit attempt diagnostics to orchestration trace.

---

## Capability probing strategy
1. Startup-time probe for configured model set.
2. Cache with TTL.
3. Refresh on explicit model error indicating capability mismatch.
4. Feed capability flags into orchestration planner (e.g., disable tool mode when unsupported).

---

## Step 6 implementation scope
Phase-1 should include:
1. FredAI auth manager
2. OpenAI-compatible request path + translation shim
3. Basic capability map
4. Error normalization + retry hints
5. Minimal telemetry fields for calls

Out of scope for this step:
- multi-provider auto-failover mesh
- advanced model quality routing by task class

---

## Deliverable for Step 6
A FredAI adapter module that can:
- authenticate reliably,
- execute model calls via canonical interface,
- normalize provider quirks and failures,
- provide capability metadata for orchestration decisions.

---

## Step 6 acceptance tests
1. Valid auth + request -> canonical response object.
2. Expired token -> refresh + recover.
3. 403 response -> normalized hard fail.
4. 429 response -> retry path invoked.
5. Tool-call response shape parsed correctly.
6. Unexpected response schema -> adapter schema error classification.
