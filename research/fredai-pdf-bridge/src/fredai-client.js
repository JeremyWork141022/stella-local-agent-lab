import OpenAI from "openai";

function required(name) {
  const v = process.env[name]?.trim();
  if (!v) throw new Error(`Missing required env: ${name}`);
  return v;
}

export function createFredaiClient() {
  return new OpenAI({
    apiKey: required("FREDAI_API_KEY"),
    baseURL: required("FREDAI_BASE_URL")
  });
}

export async function askFredai({ prompt }) {
  const client = createFredaiClient();
  const model = required("FREDAI_MODEL");
  const temperature = Number(process.env.FREDAI_TEMPERATURE || 0.2);

  const res = await client.chat.completions.create({
    model,
    temperature,
    messages: [
      {
        role: "system",
        content: "You are a precise assistant. If source is incomplete, state limits clearly."
      },
      {
        role: "user",
        content: prompt
      }
    ]
  });

  return {
    model: res.model,
    usage: res.usage,
    text: res.choices?.[0]?.message?.content || ""
  };
}
