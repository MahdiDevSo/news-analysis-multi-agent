import { createTool } from "@inngest/agent-kit";
import { z } from "zod";

export const saveSentimentsTool = createTool({
  name: "save_sentiments",

  description: "Save the sentiment analysis of the articles to the database",

  parameters: z.object({
    sentiments: z.array(
      z.object({
        sentiment: z.enum(["positive", "negative", "neutral"]),
        score: z.number().min(0).max(1),
        reasoning: z.string(),
      }),
    ),
  }),

  handler: async (input, { network, step }) => {
    if (!network) {
      throw new Error("Agent network is required");
    }

    if (!step) {
      throw new Error("Inngest step is required");
    }

    // Store sentiments in the network state
    network.state.data.sentiments = input.sentiments;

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
            "state.sentiments": input.sentiments,
            "progress.sentimentAnalyzer": "completed",
            updatedAt: new Date(),
          },
        },
      );

      if (result.matchedCount === 0) {
        throw new Error("No matching running result found");
      }

      console.log("[Sentiment Analyzer] DB Update Result:", {
        matched: result.matchedCount,
        modified: result.modifiedCount,
      });
    });

    return {
      success: true,
      count: input.sentiments.length,
    };
  },
});

export const savePostsTool = createTool({
  name: "save_posts",
  description: "Save the social media posts to the database",
  parameters: z.object({
    posts: z.array(
      z.object({
        type: z.enum(["twitter", "linkedin", "youtube"]),
        content: z.string(),
        hashtags: z.array(z.string()),
      }),
    ),
  }),

  handler: async (input, { network, step }) => {
    if (!network) {
      throw new Error("Agent network is required");
    }

    if (!step) {
      throw new Error("Inngest step is required");
    }

    // Store the posts in the network state
    network.state.data.posts = input.posts;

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
            "state.posts": input.posts,
            "progress.contentCreator": "completed",
            updatedAt: new Date(),
          },
        },
      );

      if (result.matchedCount === 0) {
        throw new Error("No matching running result found");
      }

      console.log("[Content Creator] DB Update Result:", {
        matched: result.matchedCount,
        modified: result.modifiedCount,
      });
    });

    return {
      success: true,
      count: input.posts.length,
    };
  },
});

export const approveContentTool = createTool({
  name: "approve_content",

  description: "Approve or reject content",

  parameters: z.object({
    approved: z.boolean(),
    notes: z.string().default(""),
  }),

  handler: async (input, { network, step }) => {
    if (!network) {
      throw new Error("Agent network is required");
    }

    if (!step) {
      throw new Error("Inngest step is required");
    }

    // Store moderation results in network state
    network.state.data.approved = input.approved;
    network.state.data.notes = input.notes;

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
            "state.approved": input.approved,
            "state.moderatorNotes": input.notes,
            "progress.moderator": "completed",
            status: "success",
            updatedAt: new Date(),
            completedAt: new Date(),
          },
        },
      );

      if (result.matchedCount === 0) {
        throw new Error("No matching running result found");
      }

      console.log("[Moderator] DB Update Result:", {
        matched: result.matchedCount,
        modified: result.modifiedCount,
      });
    });

    return {
      success: true,
      approved: input.approved,
      notes: input.notes,
    };
  },
});