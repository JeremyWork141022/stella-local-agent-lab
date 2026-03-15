import { spawnSync } from "node:child_process";

function resolveGatewayHttpBase(gatewayOptions = {}) {
  if (gatewayOptions.httpBaseUrl) return String(gatewayOptions.httpBaseUrl).replace(/\/$/, "");
  if (process.env.OPENCLAW_GATEWAY_HTTP) {
    return String(process.env.OPENCLAW_GATEWAY_HTTP).replace(/\/$/, "");
  }
  return "http://127.0.0.1:18789";
}

function normalizeTranscriptToMessages(transcript = []) {
  return (transcript || []).map((m) => ({
    role: m.role === "tool" ? "assistant" : m.role,
    content: String(m.content || ""),
  }));
}

function buildSystemPrompt(systemPromptSections = {}) {
  const parts = [];
  if (systemPromptSections.identity) parts.push(`Identity:\n${systemPromptSections.identity}`);
  if (systemPromptSections.policy) parts.push(`Policy:\n${systemPromptSections.policy}`);
  if (systemPromptSections.memory) parts.push(`Memory:\n${systemPromptSections.memory}`);
  return parts.join("\n\n").trim();
}

function toOpenAiToolSchemas(availableTools = []) {
  return (availableTools || []).map((t) => ({
    type: "function",
    function: {
      name: t.name,
      description: `Runtime tool: ${t.name} (${t.category || "general"})`,
      parameters: {
        type: "object",
        properties: {},
        additionalProperties: true,
      },
    },
  }));
}

export function buildLlmApiRequestFromOrchestration(orchestrated) {
  const system = buildSystemPrompt(orchestrated?.contextPackage?.systemPromptSections || {});
  const transcript = normalizeTranscriptToMessages(orchestrated?.contextPackage?.transcript || []);
  const userPrompt = String(orchestrated?.contextPackage?.userPrompt || "");

  const messages = [];
  if (system) messages.push({ role: "system", content: system });
  messages.push(...transcript);
  messages.push({ role: "user", content: userPrompt });

  const tools = toOpenAiToolSchemas(orchestrated?.contextPackage?.availableTools || []);

  return {
    model: orchestrated?.runEnvelope?.modelOverrides?.model || "openclaw",
    stream: false,
    messages,
    ...(tools.length > 0 ? { tools } : {}),
    user: orchestrated?.runEnvelope?.sessionKey,
  };
}

export function sendLlmApiRequestSync(orchestrated, gatewayOptions = {}) {
  const base = resolveGatewayHttpBase(gatewayOptions);
  const url = `${base}/v1/chat/completions`;
  const payload = buildLlmApiRequestFromOrchestration(orchestrated);

  const args = ["-sS", "-X", "POST", url, "-H", "Content-Type: application/json"];
  const token = gatewayOptions.token || process.env.OPENCLAW_GATEWAY_TOKEN;
  if (token) {
    args.push("-H", `Authorization: Bearer ${token}`);
  }
  args.push("--data", JSON.stringify(payload));

  const res = spawnSync("curl", args, { encoding: "utf8", env: process.env });
  if (res.error) {
    throw new Error(`Failed to call LLM API bridge: ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error((res.stderr || res.stdout || "LLM API bridge failed").trim());
  }

  const raw = String(res.stdout || "").trim();
  if (!raw) return { request: payload, response: {} };

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Invalid JSON from LLM API bridge: ${raw.slice(0, 400)}`);
  }

  return {
    request: payload,
    response: parsed,
    endpoint: "/v1/chat/completions",
  };
}
