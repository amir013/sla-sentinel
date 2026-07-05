import { NextRequest, NextResponse } from "next/server";
import { investigate } from "@/lib/agent";
import { getCachedResult, setCachedResult, cacheKey } from "@/lib/cache";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.incident || typeof body.incident !== "string") {
      return NextResponse.json(
        { error: "Missing required field: incident (string)" },
        { status: 400 }
      );
    }

    const key = cacheKey(body.incident);

    // Return cached result for instant demo replay
    const cached = getCachedResult(key);
    if (cached) {
      return NextResponse.json({ ...cached, _cached: true });
    }

    // Live investigation with Vultr LLM
    const result = await investigate({ raw_text: body.incident });

    // Cache for next time
    setCachedResult(key, result);

    return NextResponse.json({ ...result, _cached: false });
  } catch (error) {
    console.error("Investigation failed:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Internal investigation error",
      },
      { status: 500 }
    );
  }
}
