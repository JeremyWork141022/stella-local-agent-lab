import { randomUUID } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";

function buildGatewayArgs(method, params, options = {}) {
  const args = ["gateway", "call", method, "--json"];
  if (options.url) args.push("--url", options.url);
  if (options.token) args.push("--token", options.token);
  if (options.password) args.push("--password", options.password);
  if (params !== undefined) {
    args.push("--params", JSON.stringify(params));
  }
  return args;
}

export function callGatewaySync(method, params, options = {}) {
  const args = buildGatewayArgs(method, params, options);
  const res = spawnSync("openclaw", args, {
    encoding: "utf8",
    env: process.env,
  });

  if (res.error) {
    throw new Error(`Failed to execute openclaw: ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error((res.stderr || res.stdout || `Gateway call failed (${res.status})`).trim());
  }

  const raw = (res.stdout || "").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Invalid JSON from gateway (${method}): ${raw.slice(0, 400)}`);
  }
}

export function callGateway(method, params, options = {}) {
  return new Promise((resolve, reject) => {
    const args = buildGatewayArgs(method, params, options);
    const child = spawn("openclaw", args, {
      env: process.env,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });

    child.on("error", (err) => reject(new Error(`Failed to execute openclaw: ${err.message}`)));
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error((stderr || stdout || `Gateway call failed (${code})`).trim()));
        return;
      }
      const raw = stdout.trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error(`Invalid JSON from gateway (${method}): ${raw.slice(0, 400)}`));
      }
    });
  });
}

export function buildChatSendParams({ sessionKey, message, thinking, deliver = false, timeoutMs }) {
  return {
    sessionKey,
    message,
    ...(thinking ? { thinking } : {}),
    deliver,
    ...(typeof timeoutMs === "number" ? { timeoutMs } : {}),
    idempotencyKey: randomUUID(),
  };
}
