import OpenAI from "openai";

const VULTR_API_KEY = process.env.vultr_key;
const VULTR_BASE_URL = "https://api.vultrinference.com/v1";

export const VULTR_MODEL = "nvidia/Nemotron-Cascade-2-30B-A3B";
const TIMEOUT_MS = 8000;

let client: OpenAI | null = null;

export function getVultrClient(): OpenAI {
  if (!client) {
    if (!VULTR_API_KEY) {
      throw new Error("VULTR_API_KEY not set. Add vultr_key to .env");
    }
    client = new OpenAI({
      baseURL: VULTR_BASE_URL,
      apiKey: VULTR_API_KEY,
    });
  }
  return client;
}

function timeout<T>(ms: number): Promise<T> {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`Timeout after ${ms}ms`)), ms)
  );
}

export async function extractJSON(
  prompt: string,
  schemaDescription: string
): Promise<Record<string, unknown>> {
  const vultr = getVultrClient();
  const systemPrompt = `You are an enterprise SLA analyst. ${schemaDescription}
Return ONLY valid JSON. No explanation, no markdown wrapping.`;

  const completion = await Promise.race([
    vultr.chat.completions.create({
      model: VULTR_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.1,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    }),
    timeout<never>(TIMEOUT_MS),
  ]);

  const raw = completion.choices[0]?.message?.content;
  if (!raw) throw new Error("Vultr returned empty response");

  try {
    return JSON.parse(raw);
  } catch {
    const cleaned = raw.replace(/```json\s*|\s*```/g, "").trim();
    return JSON.parse(cleaned);
  }
}

export async function generateText(
  prompt: string,
  systemPrompt: string
): Promise<string> {
  const vultr = getVultrClient();

  const completion = await Promise.race([
    vultr.chat.completions.create({
      model: VULTR_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      max_tokens: 3000,
    }),
    timeout<never>(TIMEOUT_MS),
  ]);

  const text = completion.choices[0]?.message?.content;
  if (!text) throw new Error("Vultr returned empty response");
  return text;
}
