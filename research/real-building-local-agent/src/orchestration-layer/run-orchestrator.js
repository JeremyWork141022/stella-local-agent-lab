import { createNormalizedRunEnvelope } from "../gateway-layer/run-envelope.js";
import { fetchHistorySync, sendChatSync } from "../gateway-layer/chat-gateway-service.js";
import {
  buildMemoryContext,
  normalizeHistoryMessages,
  composeSystemPromptSections,
} from "./context-builder.js";
import { getDefaultToolCatalog, resolveAvailableTools } from "./tool-policy.js";

const DEFAULT_BASE_IDENTITY =
  "You are Fred local agent. Be precise, safe, and action-oriented. Use tools deliberately.";

const DEFAULT_POLICY_TEXT =
  "Follow session continuity, keep responses concise unless asked, and surface clear next actions.";

export function orchestrateChatSync(input, gatewayOptions = {}, opts = {}) {
  const envelopeResult = createNormalizedRunEnvelope(input);
  if (!envelopeResult.ok) {
    throw new Error(envelopeResult.error || "invalid run envelope");
  }
  const runEnvelope = envelopeResult.envelope;

  // OpenClaw-like context preparation before model/action turn.
  const history = fetchHistorySync(
    { sessionKey: runEnvelope.sessionKey, limit: opts.historyLimit || 30 },
    gatewayOptions,
  );
  const transcript = normalizeHistoryMessages(history, opts.maxTranscriptTurns || 10);

  const workspaceDir = opts.workspaceDir || process.cwd();
  const memorySnippets = buildMemoryContext({
    query: runEnvelope.promptText,
    workspaceDir,
    maxSnippets: opts.maxMemorySnippets || 4,
    maxCharsPerSnippet: opts.maxCharsPerSnippet || 500,
  });

  const systemPromptSections = composeSystemPromptSections({
    baseIdentity: opts.baseIdentity || DEFAULT_BASE_IDENTITY,
    policyText: opts.policyText || DEFAULT_POLICY_TEXT,
    memorySnippets,
  });

  const toolCatalog = getDefaultToolCatalog();
  const toolAvailability = resolveAvailableTools({
    catalog: toolCatalog,
    allowAllTools: true,
    requestedTools: input.requestedTools,
    denyTools: input.denyTools,
  });

  const contextPackage = {
    transcript,
    memorySnippets,
    systemPromptSections,
    availableTools: toolAvailability.availableTools,
    toolPolicy: toolAvailability.policy,
    userPrompt: runEnvelope.promptText,
  };

  // Phase-1 orchestration execution: gateway layer send. Keep trace explicit.
  const execution = sendChatSync(
    {
      ...input,
      sessionKey: runEnvelope.sessionKey,
      message: runEnvelope.promptText,
      channelSource: runEnvelope.channelSource,
    },
    gatewayOptions,
  );

  return {
    layer: "orchestration",
    runEnvelope,
    contextPackage,
    executionPlan: {
      strategy: "prepare_context_then_chat_send",
      usedGatewayMethod: execution.gatewayMethod,
    },
    gateway: execution,
  };
}
