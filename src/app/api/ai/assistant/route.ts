import { NextResponse } from "next/server";
import { generateAssistantResponse } from "@/server/ai-service";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { prompt?: string };
    const prompt = body.prompt?.trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const result = await generateAssistantResponse(prompt);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Failed to process AI assistant request" },
      { status: 500 }
    );
  }
}
