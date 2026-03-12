# 06 — Scheduler Layer (Cron)

## What is the Scheduler Layer?
Scheduler runs agent tasks automatically on defined schedules.

It is responsible for:
1. Defining recurring/one-shot jobs
2. Triggering gateway/orchestration runs on schedule
3. Handling retry/backoff for failed jobs
4. Persisting run logs and statuses
5. Sending failure/success alerts per policy

In simple terms: this is the **time-based automation engine**.

---

## Why this step is after FredAI adapter
- Scheduled jobs are mostly unattended; auth/reliability must already be stable.
- Cron magnifies runtime failures, so robustness first, automation second.

---

## OpenClaw source code references for this step
Primary references:
1. `src/cron/service.ts`
2. `src/cron/schedule.ts`
3. `src/cron/store.ts`
4. `src/cron/delivery.ts`
5. `src/cron/run-log.ts`
6. `src/cron/isolated-agent/run.ts`
7. `src/cron/isolated-agent/session.ts`
8. `src/cron/normalize.ts`

Supplemental:
- `docs/automation/cron-jobs.md`
- `docs/automation/cron-vs-heartbeat.md`

---

## FredAI adaptation goals
Required behavior:
1. Define jobs with cron or interval schedule.
2. Trigger runs using same orchestration contracts as interactive mode.
3. Apply timeout + retries according to job policy.
4. Persist each run outcome with timestamps and metadata.
5. Prevent duplicate overlap if previous run is still active.

---

## Job contract (recommended)
```json
{
  "id": "job-daily-status",
  "enabled": true,
  "schedule": "0 9 * * 1-5",
  "timezone": "America/New_York",
  "task": {
    "prompt": "Summarize EVA pipeline status",
    "sessionScope": "cron:eva-status",
    "model": "fredai-model-x"
  },
  "retry": {
    "maxAttempts": 3,
    "baseDelayMs": 10000,
    "maxDelayMs": 180000
  },
  "timeoutMs": 300000,
  "concurrency": "skip-if-running"
}
```

---

## Run log contract (recommended)
```json
{
  "jobId": "job-daily-status",
  "runId": "uuid",
  "startedAt": "ISO",
  "endedAt": "ISO",
  "status": "success|failed|timeout|skipped",
  "attempt": 1,
  "error": null,
  "summary": "1-line outcome"
}
```

---

## Step 7 implementation scope
Phase-1 should include:
1. Add/list/enable/disable job operations
2. Basic cron parser + next-run calculation
3. Isolated run execution with timeout
4. Retry for retryable failures
5. Run logs persisted locally
6. Optional alert hook for repeated failures

Out of scope for this step:
- distributed scheduler cluster
- exactly-once guarantees across multiple hosts
- complex DAG/dependency scheduler

---

## Reliability controls
1. **No overlap mode**
   - default `skip-if-running`
2. **Timeout guard**
   - kill run if exceeds budget
3. **Retry budget**
   - bounded attempts only
4. **Failure streak policy**
   - alert/escalate after N consecutive failures
5. **Crash recovery**
   - on restart, mark stale runs and re-arm timers safely

---

## Deliverable for Step 7
A scheduler subsystem that can:
- run recurring jobs safely,
- use existing runtime orchestration end-to-end,
- persist run history,
- recover from transient provider/runtime failures.

---

## Step 7 acceptance tests
1. Cron schedule fires at expected next run.
2. Disabled job does not fire.
3. Long run with no-overlap -> next trigger skipped.
4. Retryable failure -> retry attempts executed.
5. Non-retryable auth failure -> immediate failure, no retries.
6. Restart process -> schedules recovered correctly.
