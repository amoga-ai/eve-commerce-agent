import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { defineAgent } from "eve";

const openrouter = createOpenAICompatible({
  name: "openrouter",
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
  includeUsage: true,
});

export default defineAgent({
  defaultTools: false,
  model: openrouter("qwen/qwen3.6-flash"),
  modelContextWindowTokens: 128_000,
  reasoning: "low",
  compaction: { threshold: 0.7 },
});