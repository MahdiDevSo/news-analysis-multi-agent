import { createState } from "@inngest/agent-kit";
import { inngest } from "./client";
import { newsAnalysisNetwork } from "@/lib/network";
import { getDB } from "@/lib/db";

export const newsAnalysisWorkflow = inngest.createFunction(
  {
    id: "news-analysis-workflow",
    triggers: { event: "ai.agents/run" },

    // Save failure after all retries are exhausted
    onFailure: async ({ event, error, step }) => {
      const runId = event.data.event.data.runId;

      await step.run("save-workflow-failure", async () => {
        const db = await getDB();

        await db.collection("results").updateOne(
          {
            runId,
            status: "running",
          },
          {
            $set: {
              status: "failed",
              error: error.message,
              failedAt: new Date(),
              updatedAt: new Date(),
            },
          },
        );
      });
    },
  },

  async ({ event, step }) => {
    const input = event.data.input;
    const runId = event.data.runId;
    const limit = event.data.limit || 1;

    console.log("[Inngest] Starting agents in background");
    console.log("Input:", input);
    console.log("RunId:", runId);
    console.log("Limit:", limit);

    try {
      // Initialize MongoDB result document
      await step.run("initialize-result", async () => {
        const db = await getDB();

        await db.collection("results").updateOne(
          { runId },
          {
            $setOnInsert: {
              runId,
              status: "running",
              state: {},
              progress: {
                newsScout: "pending",
                sentimentAnalyzer: "pending",
                contentCreator: "pending",
                posterGenerator: "pending",
                moderator: "pending",
              },
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          },
          {
            upsert: true,
          },
        );

        console.log("[Inngest] Result initialized:", runId);
      });

      // Run the multi-agent network
      const result = await newsAnalysisNetwork.run(input, {
        state: createState({
          runId,
          limit,
        }),
      });

      // Return a lightweight result summary
      return {
        status: "success",
        runId,
        result: {
          articles: result.state.data.articles?.length || 0,
          sentiments: result.state.data.sentiments?.length || 0,
          posts: result.state.data.posts?.length || 0,
          posters: result.state.data.posters?.length || 0,
          approved: result.state.data.approved,
        },
      };
    } catch (error) {
      console.error("[Inngest] Error running agents:", error);

      throw error;
    }
  },
);
