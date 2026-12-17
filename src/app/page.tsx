"use client";

import ArticleCard from "@/components/ArticleCard";
import JobStatus from "@/components/JobStatus";
import PosterCard from "@/components/PosterCard";
import PostsCard from "@/components/PostsCard";
import SearchInput from "@/components/search-input";
import SentimentCard from "@/components/SentimentCard";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { WorkflowResult } from "@/types/news";

export default function Home() {
  const [input, setInput] = useState("");
  const [limit, setLimit] = useState(1);
  const [runId, setRunId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    data: result,
    isLoading,
    error,
  } = useQuery<WorkflowResult>({
    queryKey: ["results", runId],

    queryFn: async () => {
      const response = await fetch(`/api/results/${runId}`);

      if (!response.ok) {
        throw new Error("Failed to fetch results");
      }

      return response.json();
    },

    enabled: !!runId,

    refetchInterval: (query) => {
      const data = query.state.data;

      // Stop polling when successful or failed
      if (data?.status === "success" || data?.status === "failed") {
        return false;
      }

      return 2000;
    },
  });

  const isRunning = isSubmitting || isLoading || result?.status === "running";

  const handleRun = async () => {
    if (!input.trim() || isRunning) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/run-agents", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          input: input.trim(),
          limit,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to run agents");
      }

      if (typeof data.runId !== "string" || !data.runId) {
        throw new Error("Invalid run ID");
      }

      setRunId(data.runId);

      console.log("Run ID:", data.runId);
    } catch (error) {
      console.error("Error running agents:", error);

      setSubmitError(
        error instanceof Error ? error.message : "Failed to run agents",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const state = result?.state ?? {};

  return (
    <main className="min-h-screen bg-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 border-b pb-4">
          <h1 className="text-3xl font-bold text-gray-900">AI News Agents</h1>

          <p className="text-gray-600 mt-1">
            Multi-agent system with intelligent routing
          </p>
        </div>

        {/* Input Form */}
        <SearchInput
          input={input}
          limit={limit}
          onInputChange={setInput}
          onLimitChange={setLimit}
          onRun={handleRun}
          isLoading={isRunning}
        />

        {/* API Errors */}
        {(submitError || error) && (
          <p
            role="alert"
            className="mb-6 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {submitError || error?.message}
          </p>
        )}

        {/* Result Status */}
        {result && (
          <>
            <JobStatus
              status={result.status}
              articles={state.articles?.length}
              sentiments={state.sentiments?.length}
              posts={state.posts?.length}
              posters={state.posters?.length}
              approved={state.approved}
            />

            {result.status === "failed" && (
              <p role="alert" className="mb-6 text-sm text-red-600">
                {result.error || "Workflow failed"}
              </p>
            )}

            {/* Data Grid */}
            <div className="grid md:grid-cols-2 gap-6">
              <ArticleCard articles={state.articles || []} />

              <SentimentCard sentiments={state.sentiments || []} />

              <PostsCard posts={state.posts || []} />

              <PosterCard posters={state.posters || []} />
            </div>
          </>
        )}
      </div>
    </main>
  );
}
