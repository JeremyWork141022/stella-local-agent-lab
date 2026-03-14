import { randomUUID } from "node:crypto";

const CONTROL_CHAR_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function sanitizeMessageInput(input) {
  const raw = String(input ?? "").normalize("NFC");
  if (raw.includes("\u0000")) {
    return { ok: false, error: "message must not contain null bytes" };
  }
  const message = raw.replace(CONTROL_CHAR_RE, "").trim();
  if (!message) {
    return { ok: false, error: "message required" };
  }
  return { ok: true, message };
}

export function resolveSessionIdAndKey(params = {}) {
  const {
    sessionKey,
    userRequestedNewSession = false,
    senderIdentity,
    requestNature,
    defaultSessionKey = "fred:main",
  } = params;

  const baseKey = String(sessionKey || defaultSessionKey).trim() || defaultSessionKey;

  // Phase-1 policy: simple deterministic route unless explicit new-session.
  let resolvedKey = baseKey;
  if (userRequestedNewSession) {
    const suffix = new Date().toISOString().replace(/[:.]/g, "-");
    resolvedKey = `${baseKey}:new:${suffix}`;
  } else if (senderIdentity && String(senderIdentity).trim()) {
    // Keep this conservative and traceable; avoids silent session-mixing.
    resolvedKey = `${baseKey}:from:${String(senderIdentity).trim().toLowerCase()}`;
  } else if (requestNature && String(requestNature).trim()) {
    resolvedKey = `${baseKey}:kind:${String(requestNature).trim().toLowerCase()}`;
  }

  return {
    sessionId: randomUUID(),
    sessionKey: resolvedKey,
  };
}

export function createNormalizedRunEnvelope(params = {}) {
  const requestId = randomUUID();
  const runId = randomUUID();
  const session = resolveSessionIdAndKey(params);
  const sanitized = sanitizeMessageInput(params.message ?? "");

  if (!sanitized.ok) {
    return { ok: false, error: sanitized.error };
  }

  return {
    ok: true,
    envelope: {
      requestId,
      runId,
      sessionId: session.sessionId,
      sessionKey: session.sessionKey,
      promptText: sanitized.message,
      channelSource: params.channelSource || "cli",
      attachmentRefs: Array.isArray(params.attachmentRefs) ? params.attachmentRefs : [],
      modelOverrides: params.modelOverrides || null,
      runtimeOverrides: params.runtimeOverrides || null,
      phase1Assumptions: {
        allUsersCanUseAllTools: true,
        usersSendResponsibleRequests: true,
      },
      createdAt: new Date().toISOString(),
    },
  };
}
