import { openai } from "@inngest/agent-kit";

export const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

export const openRouterModel = openai({
  model: process.env.OPENROUTER_MODEL || "openai/gpt-5-mini",
  apiKey: process.env.OPENROUTER_API_KEY,
  baseUrl: `${OPENROUTER_BASE_URL}/`,
});

export const openRouterImageModel =
  process.env.OPENROUTER_IMAGE_MODEL || "google/gemini-2.5-flash-image";
