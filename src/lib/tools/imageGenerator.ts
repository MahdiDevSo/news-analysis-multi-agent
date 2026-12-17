import { createTool } from "@inngest/agent-kit";
import { z } from "zod";
import { OPENROUTER_BASE_URL, openRouterImageModel } from "../openrouter";

interface ImageResponse {
  choices?: {
    message?: {
      images?: {
        image_url: {
          url: string;
        };
      }[];
    };
  }[];
}

interface Poster {
  url: string;
  prompt: string;
}

export const generatePosterTool = createTool({
  name: "generate_poster",

  description:
    "Generate a single, eye-catching poster for the social media posts",

  parameters: z.object({
    prompt: z
      .string()
      .trim()
      .min(1)
      .describe("A detailed description of the poster to generate"),
  }),

  handler: async (input, { network, step }) => {
    if (!network) {
      throw new Error("Agent network is required");
    }

    if (!step) {
      throw new Error("Inngest step is required");
    }

    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY is missing");
    }

    // Generate the poster using OpenRouter
    const imageUrl = await step.run("generate-poster", async () => {
      const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
        method: "POST",

        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          model: openRouterImageModel,

          messages: [
            {
              role: "user",
              content: input.prompt,
            },
          ],

          modalities: ["image", "text"],

          image_config: {
            aspect_ratio: "1:1",
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenRouter API returned status ${response.status}`);
      }

      const data: ImageResponse = await response.json();

      const url = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

      if (!url) {
        throw new Error("Failed to generate poster");
      }

      return url;
    });

    const poster: Poster = {
      url: imageUrl,
      prompt: input.prompt,
    };

    // Store into the network state
    const existingPosters = network.state.data.posters || [];

    network.state.data.posters = [...existingPosters, poster];

    // Save to MongoDB Atlas
    await step.run("save_to_db", async () => {
      const { getDB } = await import("../db");

      const db = await getDB();

      const runId = network.state.data.runId;

      if (!runId) {
        throw new Error("No runId found");
      }

      const result = await db.collection("results").updateOne(
        {
          runId,
          status: "running",
        },
        {
          $set: {
            "state.posters": network.state.data.posters,
            "progress.posterGenerator": "completed",
            updatedAt: new Date(),
          },
        },
      );

      if (result.matchedCount === 0) {
        throw new Error("No matching running result found");
      }

      console.log("[Poster Generator] DB Update Result:", {
        matched: result.matchedCount,
        modified: result.modifiedCount,
      });
    });

    // Fix: Do not return large image data to the AI model
    return {
      success: true,
      prompt: input.prompt,
    };
  },
});
