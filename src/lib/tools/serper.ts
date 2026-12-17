import { createTool } from "@inngest/agent-kit";
import { z } from "zod";

interface NewsArticle {
  title: string;
  link: string;
  summary?: string;
  source?: string;
  imageUrl?: string;
}

interface SerperSearchItem {
  title: string;
  link: string;
  snippet?: string;
  source?: string;
  imageUrl?: string;
}

interface SerperResponse {
  knowledgeGraph?: {
    title: string;
    descriptionLink?: string;
    description?: string;
    descriptionSource?: string;
    imageUrl?: string;
  };
  topStories?: SerperSearchItem[];
  organic?: SerperSearchItem[];
  news?: SerperSearchItem[];
}

export const serperSearchTool = createTool({
  name: "search_news",

  description:
    "Search for latest news articles about ANY topic (AI, sports, politics, technology, etc)",

  parameters: z.object({
    query: z
      .string()
      .describe("Search query - any topic the user wants news about"),
  }),

  handler: async (input, { network, step }) => {
    if (!step) {
      throw new Error("Inngest step is required");
    }

    if (!network) {
      throw new Error("Agent network is required");
    }

    const apiKey = process.env.SERPER_API_KEY;

    if (!apiKey) {
      throw new Error("SERPER_API_KEY is missing");
    }

    console.log("NEW SEARCH REQUEST called");
    console.log("Query:", input.query);

    // Serper API
    const response = await step.run("serper_api_call", async () => {
      const res = await fetch("https://google.serper.dev/search", {
        method: "POST",

        headers: {
          "X-API-KEY": apiKey,
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          q: input.query,
          page: 1,
        }),
      });

      if (!res.ok) {
        throw new Error(`Serper API returned status ${res.status}`);
      }

      const data: SerperResponse = await res.json();

      return data;
    });

    // Extract the results
    const articles: NewsArticle[] = [];

    // 1. Knowledge Graph
    if (response.knowledgeGraph) {
      articles.push({
        title: response.knowledgeGraph.title,
        link: response.knowledgeGraph.descriptionLink || "",
        summary: response.knowledgeGraph.description,
        source: response.knowledgeGraph.descriptionSource || "Knowledge Graph",
        imageUrl: response.knowledgeGraph.imageUrl,
      });
    }

    // 2. Top Stories
    if (response.topStories) {
      response.topStories.forEach((item) => {
        articles.push({
          title: item.title,
          link: item.link,
          summary: item.snippet || `Latest news from ${item.source}`,
          source: item.source,
          imageUrl: item.imageUrl,
        });
      });
    }

    // 3. Organic Results
    if (response.organic) {
      response.organic.forEach((item) => {
        articles.push({
          title: item.title,
          link: item.link,
          summary: item.snippet,
          source: item.source,
          imageUrl: item.imageUrl,
        });
      });
    }

    // 4. Fallback to News
    if (articles.length === 0 && response.news) {
      response.news.forEach((item) => {
        articles.push({
          title: item.title,
          link: item.link,
          summary: item.snippet,
          source: item.source,
          imageUrl: item.imageUrl,
        });
      });
    }

    // Fix: Limit articles to reduce model context
    const requestedLimit = Number(network.state.data.limit);

    const limit =
      Number.isInteger(requestedLimit) && requestedLimit > 0
        ? requestedLimit
        : 1;

    const limitedArticles = articles.slice(0, limit);

    // Store in network state
    network.state.data.articles = limitedArticles;

    // Save to MongoDB
    await step.run("save_to_db", async () => {
      const { getDB } = await import("../db");
      const db = await getDB();
      const runId = network.state.data.runId;

      console.log("[News Scout] Attempting to save to DB...");
      console.log("runId:", runId);
      console.log("Articles count:", limitedArticles.length);

      if (runId) {
        const result = await db.collection("results").updateOne(
          {
            runId,
            status: "running",
          },
          {
            $set: {
              "state.articles": limitedArticles,
              "progress.newsScout": "completed",
              updatedAt: new Date(),
            },
          },
        );

        console.log("[News Scout] DB Update Result:", {
          matched: result.matchedCount,
          modified: result.modifiedCount,
        });
      } else {
        console.error("[News Scout] No runId in state!");
      }
    });

    return {
      success: true,
      count: limitedArticles.length,
    };
  },
});
