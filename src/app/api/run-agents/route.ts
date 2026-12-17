import { randomUUID } from "node:crypto";
import { inngest } from "@/app/inngest/client";
import { getDB } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const requestSchema = z.object({
  input: z.string().trim().min(1).max(1000),
  limit: z.number().int().min(1).max(10).default(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input or limit" },
        { status: 400 },
      );
    }

    const { input, limit } = parsed.data;

    const runId = `run_${randomUUID()}`;

    console.log("[API] Generated runId:", runId);

    // Save initial status to MongoDB
    const db = await getDB();

    console.log("[API] MongoDB connected:", db.databaseName);

    const insertResult = await db.collection("results").insertOne({
      runId,
      input,
      limit,
      status: "running",
      progress: {
        newsScout: "pending",
        sentimentAnalyzer: "pending",
        contentCreator: "pending",
        posterGenerator: "pending",
        moderator: "pending",
      },
      state: {},
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log("[API] Initial DB record created:", insertResult.insertedId);

    // Trigger the background workflow
    try {
      console.log("[API] Sending Inngest event...");

      await inngest.send({
        name: "ai.agents/run",
        data: {
          input,
          runId,
          limit,
        },
      });

      console.log("[API] Inngest event sent successfully");
    } catch (error) {
      console.error("[API] Inngest dispatch failed:", error);

      await db.collection("results").updateOne(
        { runId, status: "running" },
        {
          $set: {
            status: "failed",
            error: "Failed to dispatch workflow",
            failedAt: new Date(),
            updatedAt: new Date(),
          },
        },
      );

      throw error;
    }

    // Return immediately
    return NextResponse.json(
      {
        status: "running",
        runId,
        message: "Agents running in background",
        input,
      },
      { status: 202 },
    );
  } catch (error) {
    console.error("[API] Error running Inngest:", error);

    return NextResponse.json(
      {
        error: "Internal server error",
        ...(process.env.NODE_ENV === "development" && {
          details: error instanceof Error ? error.message : "Unknown error",
        }),
      },
      { status: 500 },
    );
  }
}
