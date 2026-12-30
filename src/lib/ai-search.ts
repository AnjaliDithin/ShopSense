import { PRODUCTS } from "@/data/catalog";
import { CategorySlug, Product } from "@/types";
import { formatINR } from "./format";

export interface SmartSearchResult {
  products: Product[];
  summary: string;
  detectedMaxPrice?: number;
  detectedCategory?: CategorySlug;
}

const CATEGORY_HINTS: { category: CategorySlug; words: string[] }[] = [
  {
    category: "accessories",
    words: ["backpack", "bag", "laptop bag", "commute", "carry", "rucksack", "office bag"],
  },
  {
    category: "electronics",
    words: ["headphone", "headphones", "earbuds", "audio", "anc", "watch", "smartwatch", "tech"],
  },
  {
    category: "footwear",
    words: ["shoe", "shoes", "running", "sneaker", "sneakers", "trainer", "footwear"],
  },
  {
    category: "fashion",
    words: ["jacket", "overshirt", "shirt", "blazer", "apparel", "fashion", "wear"],
  },
  {
    category: "home-living",
    words: ["lamp", "desk", "light", "lighting", "home", "workspace"],
  },
  {
    category: "beauty",
    words: ["serum", "skincare", "beauty", "niacinamide", "hydration", "face"],
  },
];

export function parseMaxPrice(query: string): number | undefined {
  const normalized = query.replace(/,/g, "");
  const match = normalized.match(/(?:under|below|less than|max|within|budget)\s*₹?\s*(\d{3,6})/i);
  if (match) return Number(match[1]);

  const rupeeMatch = normalized.match(/₹\s*(\d{3,6})/);
  if (rupeeMatch) return Number(rupeeMatch[1]);

  return undefined;
}

export function runAiSmartSearch(
  rawQuery: string,
  catalog: Product[] = PRODUCTS
): SmartSearchResult {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return {
      products: catalog.slice(0, 3),
      summary: "Here are three popular picks curated from our top-rated catalog.",
    };
  }

  const maxPrice = parseMaxPrice(query);
  const detectedCategory = CATEGORY_HINTS.find((h) =>
    h.words.some((w) => query.includes(w))
  )?.category;

  const stopWords = new Set([
    "i",
    "need",
    "a",
    "an",
    "the",
    "for",
    "use",
    "under",
    "below",
    "best",
    "good",
    "with",
    "and",
    "or",
    "in",
    "to",
    "me",
    "show",
    "find",
    "looking",
    "within",
    "budget",
  ]);

  const keywords = query
    .replace(/[₹,?.!"]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopWords.has(w) && !/^\d+$/.test(w));

  const scored = catalog.filter((p) => p.stockStatus !== "out_of_stock")
    .map((product) => {
      let score = 0;
      const haystack = [
        product.name,
        product.brand,
        product.categoryLabel,
        product.shortDescription,
        ...product.tags,
      ]
        .join(" ")
        .toLowerCase();

      if (detectedCategory && product.category === detectedCategory) {
        score += 12;
      }

      for (const kw of keywords) {
        if (haystack.includes(kw)) {
          score += product.name.toLowerCase().includes(kw) ? 6 : 4;
        }
      }

      if (maxPrice !== undefined) {
        if (product.price <= maxPrice) {
          score += 10;
        } else {
          score -= 25;
        }
      }

      // Rating tie-breaker
      score += product.rating;

      return { product, score };
    })
    .filter((entry) => {
      if (maxPrice !== undefined && entry.product.price > maxPrice) return false;
      if (detectedCategory && entry.product.category !== detectedCategory && entry.score < 10) {
        return false;
      }
      return entry.score > 5;
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((e) => e.product);

  const fallback =
    scored.length > 0
      ? scored
      : catalog.filter((p) =>
          maxPrice !== undefined ? p.price <= maxPrice && p.stockStatus !== "out_of_stock" : true
        ).slice(0, 3);

  let summary = "";
  if (scored.length > 0) {
    const countWord = scored.length === 1 ? "one standout option" : `${scored.length} top matches`;
    const priceClause = maxPrice ? ` under ${formatINR(maxPrice)}` : "";
    summary = `Here ${scored.length === 1 ? "is" : "are"} ${countWord}${priceClause} matched to your requirements, ranked by verified buyer ratings and feature fit.`;
  } else if (fallback.length > 0) {
    summary = `I didn't find an exact match for every constraint, so here are the closest high-rated options${maxPrice ? ` within ${formatINR(maxPrice)}` : ""}:`;
  } else {
    summary = `No products matched under ${maxPrice ? formatINR(maxPrice) : "that query"}. Try increasing your budget slightly or browsing our Accessories and Electronics categories.`;
  }

  return {
    products: fallback,
    summary,
    detectedMaxPrice: maxPrice,
    detectedCategory,
  };
}
