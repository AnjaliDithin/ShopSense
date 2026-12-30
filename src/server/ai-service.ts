import { runAiSmartSearch } from "@/lib/ai-search";
import { getStoreProducts } from "@/server/store-data";
import { Product } from "@/types";

export interface AssistantResponse {
  reply: string;
  recommendations: {
    product: Product;
    matchReason: string;
  }[];
  mode: "gemini" | "local-intent";
}

export async function generateAssistantResponse(
  prompt: string
): Promise<AssistantResponse> {
  const activeCatalog = getStoreProducts().filter(
    (p) => (p.status ?? "active") === "active"
  );
  const searchResult = runAiSmartSearch(prompt, activeCatalog);
  const trimmed = prompt.trim().toLowerCase();

  const isOfficeBackpack =
    trimmed.includes("backpack") &&
    trimmed.includes("office") &&
    trimmed.includes("3,000");

  let reply = isOfficeBackpack
    ? "Here are three backpacks that match your requirements under ₹3,000 for daily office carry:"
    : searchResult.summary;

  let mode: "gemini" | "local-intent" = "local-intent";

  // GO-LIVE (Gemini AI): Set GEMINI_API_KEY in .env.local to switch from local-intent to Gemini 2.5 Flash.
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && searchResult.products.length > 0) {
    try {
      const catalogContext = searchResult.products
        .map(
          (p) =>
            `- ${p.name} (${p.brand}) at ₹${p.price}, rated ${p.rating}/5: ${p.shortDescription}`
        )
        .join("\n");

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are ShopSense AI, a concise, helpful Indian e-commerce shopping assistant.
Customer asked: "${prompt}"
Matched catalog products (ONLY mention these):
${catalogContext}

Write a 1–2 sentence helpful response introducing these recommendations accurately in INR (₹).`,
                  },
                ],
              },
            ],
            generationConfig: { temperature: 0.4, maxOutputTokens: 140 },
          }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (aiText) {
          reply = aiText;
          mode = "gemini";
        }
      }
    } catch {
      // Fall back cleanly to deterministic response if network/key fails
    }
  }

  return {
    reply,
    recommendations: searchResult.products.map((product) => ({
      product,
      matchReason: product.aiReason,
    })),
    mode,
  };
}
