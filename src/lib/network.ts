import { createNetwork, createRoutingAgent } from "@inngest/agent-kit";
import { doneTool, routeToAgentTool } from "./tools/router";
import { openRouterModel } from "./openrouter";

import {
  contentCreatorAgent,
  moderatorAgent,
  newsScoutAgent,
  posterGeneratorAgent,
  sentimentAnalyzerAgent,
} from "./agents";

const supervisorAgent = createRoutingAgent({
  name: "supervisor",

  description: "AI supervisor that orchestrates the news analysis workflow",

  system: ({ network }) => {
    const state = network?.state.data;
    const agents = Array.from(network?.agents.values() || []);

    console.log("[Supervisor] Current progress:", {
      articles: state?.articles?.length || 0,
      sentiments: state?.sentiments?.length || 0,
      posts: state?.posts?.length || 0,
      posters: state?.posters?.length || 0,
      approved: state?.approved,
    });

    return `
      You are an intelligent supervisor managing a news analysis workflow.

      **Current State:**
      - Articles found: ${state?.articles?.length || 0}
      - Sentiments analyzed: ${state?.sentiments?.length || 0}
      - Posts created: ${state?.posts?.length || 0}
      - Posters generated: ${state?.posters?.length || 0}
      - Content approved: ${
        state?.approved === undefined
          ? "Not yet reviewed"
          : state.approved
            ? "Yes"
            : "No"
      }

      **Available Agents:**
      ${agents.map((agent) => `- ${agent.name}: ${agent.description}`).join("\n")}

      **Your Job:**
      1. Analyze the current state.
      2. Decide which agent should run next.
      3. Use route_to_agent to select the next agent.
      4. Use done when the workflow is complete.

      **Workflow Logic:**
      - If no articles: route to "news-scout".
      - If articles but no sentiments: route to "sentiment-analyzer".
      - If sentiments but no posts: route to "content-creator".
      - If posts but no posters: route to "poster-generator".
      - If everything is done but not reviewed: route to "moderator".
      - If approved: call done.
      - If rejected: call done with the rejection reasoning.

      Always use the exact agent names.
      Do not repeat completed steps.
      Call only one routing tool at a time.
    `;
  },

  model: openRouterModel,

  tools: [routeToAgentTool, doneTool],

  tool_choice: "auto",

  lifecycle: {
    onRoute: ({ result, network }) => {
      if (!network) {
        throw new Error("Agent network is required");
      }

      if (!result.toolCalls || result.toolCalls.length === 0) {
        return undefined;
      }

      // Get the first tool call
      const tool = result.toolCalls[0];

      // Stop the network
      if (tool.tool.name === "done") {
        return undefined;
      }

      // Route to the selected agent
      if (tool.tool.name === "route_to_agent") {
        const content = tool.content;

        const agentName =
          typeof content === "string"
            ? content
            : content && typeof content === "object" && "data" in content
              ? content.data
              : undefined;

        if (typeof agentName !== "string" || !network.agents.has(agentName)) {
          throw new Error("Invalid agent routing result");
        }

        return [agentName];
      }

      return undefined;
    },
  },
});

export const newsAnalysisNetwork = createNetwork({
  name: "news_analysis_workflow",

  description:
    "Multi-agent system for news analysis and social media content creation",

  agents: [
    newsScoutAgent,
    sentimentAnalyzerAgent,
    contentCreatorAgent,
    posterGeneratorAgent,
    moderatorAgent,
  ],

  router: supervisorAgent,

  maxIter: 20,
});
