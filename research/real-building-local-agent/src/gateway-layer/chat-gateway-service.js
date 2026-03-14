import { buildChatSendParams, callGateway, callGatewaySync } from "../lib/gateway-cli.js";
import { createNormalizedRunEnvelope } from "./run-envelope.js";

function mapEnvelopeToGatewaySendParams(envelope, options = {}) {
  return buildChatSendParams({
    sessionKey: envelope.sessionKey,
    message: envelope.promptText,
    thinking: options.thinking,
    deliver: Boolean(options.deliver),
    timeoutMs: typeof options.timeoutMs === "number" ? options.timeoutMs : undefined,
  });
}

export function sendChatSync(input, gatewayOptions = {}) {
  const run = createNormalizedRunEnvelope(input);
  if (!run.ok) {
    throw new Error(run.error || "invalid request envelope");
  }

  const params = mapEnvelopeToGatewaySendParams(run.envelope, input);
  const gatewayResult = callGatewaySync("chat.send", params, gatewayOptions);

  return {
    runEnvelope: run.envelope,
    gatewayMethod: "chat.send",
    gatewayParams: params,
    gatewayResult,
  };
}

export async function sendChat(input, gatewayOptions = {}) {
  const run = createNormalizedRunEnvelope(input);
  if (!run.ok) {
    throw new Error(run.error || "invalid request envelope");
  }

  const params = mapEnvelopeToGatewaySendParams(run.envelope, input);
  const gatewayResult = await callGateway("chat.send", params, gatewayOptions);

  return {
    runEnvelope: run.envelope,
    gatewayMethod: "chat.send",
    gatewayParams: params,
    gatewayResult,
  };
}

export function fetchHistorySync(input, gatewayOptions = {}) {
  const { sessionKey = "fred:main", limit = 30 } = input || {};
  const params = { sessionKey, limit };
  const gatewayResult = callGatewaySync("chat.history", params, gatewayOptions);

  return {
    gatewayMethod: "chat.history",
    gatewayParams: params,
    gatewayResult,
  };
}

export async function fetchHistory(input, gatewayOptions = {}) {
  const { sessionKey = "fred:main", limit = 30 } = input || {};
  const params = { sessionKey, limit };
  const gatewayResult = await callGateway("chat.history", params, gatewayOptions);

  return {
    gatewayMethod: "chat.history",
    gatewayParams: params,
    gatewayResult,
  };
}
