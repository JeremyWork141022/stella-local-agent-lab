# 07 — Delivery Layer (Response + Multi-user Controls)

## What is the Delivery Layer?
Delivery handles final response routing and interaction controls for multiple users/channels.

It is responsible for:
1. Formatting and returning final response payloads
2. Routing responses to correct user/session/channel
3. Enforcing multi-user isolation and authorization
4. Managing delivery retries/idempotency
5. Exposing run-status and operational telemetry to callers

In simple terms: this is the **last-mile communication and safety boundary**.

---

## Why this step is last
- Delivery depends on all previous layers being stable.
- Multi-user controls are security-critical and should be designed with complete runtime context.

This step turns a single-user prototype into an operational platform.

---

## OpenClaw source code references for this step
Primary references:
1. `src/commands/agent/delivery.ts`
2. `src/infra/outbound/deliver.ts`
3. `src/infra/outbound/bound-delivery-router.ts`
4. `src/infra/outbound/session-binding-service.ts`
5. `src/channels/*` (provider-specific send/normalize paths)
6. `src/routing/session-key.ts`
7. `src/channels/thread-bindings-policy.ts`
8. `src/channels/allow-from.ts`

Supplemental:
- `src/auto-reply/reply/reply-tags.ts`
- `src/auto-reply/reply/reply-delivery.ts`

---

## FredAI adaptation goals
Delivery layer is provider-agnostic to FredAI.

Required behavior:
1. Return consistent response envelope from orchestration results.
2. Route to the originating session/user by default.
3. Support explicit cross-session send only with policy checks.
4. Prevent cross-user context/data leakage.
5. Emit delivery outcome events and retries when transport fails.

---

## Response envelope (recommended)
```json
{
  "runId": "uuid",
  "sessionId": "string",
  "status": "ok|error|partial",
  "assistant": {
    "text": "...",
    "attachments": []
  },
  "meta": {
    "model": "fredai-model-x",
    "durationMs": 1200,
    "toolCalls": 2,
    "truncated": false
  },
  "error": null
}
```

---

## Multi-user control model (minimum viable)
1. **Tenant boundary**
   - session belongs to one identity scope (user/channel/tenant)
2. **Access checks**
   - deny run/session read if requester is not owner or not explicitly allowed
3. **Reply binding**
   - default reply to origin conversation
4. **Cross-target actions**
   - require explicit tool route + policy gate
5. **Audit trail**
   - log who triggered what and where delivered

---

## Step 8 implementation scope
Phase-1 should include:
1. Stable final response envelope
2. Origin-bound reply routing
3. Basic multi-user authorization checks
4. Delivery retry (network/transient) with idempotency key
5. Operator-visible delivery/run status traces

Out of scope for this step:
- advanced RBAC admin UI
- federated multi-tenant identity providers
- global distributed outbound queue

---

## Idempotency and retry strategy
1. Generate idempotency key per outbound response event.
2. On retry, avoid duplicate send when prior success confirmed.
3. Retry only transport/transient failures.
4. Cap retries and escalate if exhausted.

---

## Security checks to enforce before delivery
1. Session ownership validation
2. Channel target allowlist/allow-from policy
3. Message size/content policy checks
4. Secret redaction pass for accidental leaks

---

## Deliverable for Step 8
A delivery/multi-user module that can:
- send normalized responses to correct destinations,
- enforce user/session isolation,
- provide reliable delivery with retry/idempotency,
- expose clear run and delivery statuses for operators.

---

## Step 8 acceptance tests
1. Normal request -> response delivered to originating session.
2. Cross-user session fetch/send attempt -> denied.
3. Transient delivery failure -> retried and eventually succeeds.
4. Replayed delivery event -> deduplicated by idempotency key.
5. Oversized/unsafe payload -> blocked with clear error.
6. Audit logs include requester identity and delivery target.
