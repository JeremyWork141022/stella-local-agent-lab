#!/usr/bin/env node
import process from "node:process";
import { fetchHistorySync } from "../gateway-layer/chat-gateway-service.js";
import { orchestrateChatSync } from "../orchestration-layer/run-orchestrator.js";

function parseArgs(argv) {
  const out = {
    sessionKey: "fred:main",
    message: "",
    history: false,
    limit: 20,
    thinking: undefined,
    deliver: false,
    timeoutMs: undefined,
    newSession: false,
    senderIdentity: undefined,
    requestNature: undefined,
    url: undefined,
    token: undefined,
    password: undefined,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--session" && argv[i + 1]) out.sessionKey = argv[++i];
    else if (a === "--message" && argv[i + 1]) out.message = argv[++i];
    else if (a === "--history") out.history = true;
    else if (a === "--limit" && argv[i + 1]) out.limit = Number(argv[++i]);
    else if (a === "--thinking" && argv[i + 1]) out.thinking = argv[++i];
    else if (a === "--deliver") out.deliver = true;
    else if (a === "--timeout-ms" && argv[i + 1]) out.timeoutMs = Number(argv[++i]);
    else if (a === "--new-session") out.newSession = true;
    else if (a === "--sender" && argv[i + 1]) out.senderIdentity = argv[++i];
    else if (a === "--nature" && argv[i + 1]) out.requestNature = argv[++i];
    else if (a === "--url" && argv[i + 1]) out.url = argv[++i];
    else if (a === "--token" && argv[i + 1]) out.token = argv[++i];
    else if (a === "--password" && argv[i + 1]) out.password = argv[++i];
    else if (a === "-h" || a === "--help") out.help = true;
  }
  return out;
}

function printHelp() {
  console.log(`\nFred CLI (Gateway-native)\n\nUsage:\n  node src/cli/fred-cli.js --session fred:main --message "Hello"\n  node src/cli/fred-cli.js --session fred:main --history --limit 30\n\nOptions:\n  --session <key>      Session key base (default: fred:main)\n  --message <text>     Send a message via gateway layer -> chat.send\n  --history            Fetch chat history via chat.history\n  --limit <n>          History limit (default: 20)\n  --thinking <mode>    Optional thinking mode passed to chat.send\n  --deliver            Request delivery behavior from gateway\n  --timeout-ms <ms>    chat.send timeout override\n  --new-session        Force new session route for this request\n  --sender <id>        Sender identity hint for session routing\n  --nature <kind>      Request nature hint for session routing\n  --url <ws-url>       Gateway URL override\n  --token <token>      Gateway token override\n  --password <pwd>     Gateway password override\n`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.message && !args.history)) {
    printHelp();
    process.exit(args.help ? 0 : 1);
  }

  const auth = { url: args.url, token: args.token, password: args.password };

  if (args.history) {
    const result = fetchHistorySync(
      { sessionKey: args.sessionKey, limit: Number.isFinite(args.limit) ? args.limit : 20 },
      auth,
    );
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  const result = orchestrateChatSync(
    {
      sessionKey: args.sessionKey,
      message: args.message,
      channelSource: "cli",
      userRequestedNewSession: args.newSession,
      senderIdentity: args.senderIdentity,
      requestNature: args.requestNature,
      thinking: args.thinking,
      deliver: args.deliver,
      timeoutMs: args.timeoutMs,
    },
    auth,
    {
      workspaceDir: process.cwd(),
    },
  );
  console.log(JSON.stringify(result, null, 2));
}

main();
