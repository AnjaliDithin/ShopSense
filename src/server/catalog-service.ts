import { CATEGORIES } from "@/data/catalog";
import { parseMaxPrice } from "@/lib/ai-search";
import { getDiscountPercent } from "@/lib/format";
import { CategorySlug, Product, ProductStatus } from "@/types";
import { getStoreProducts, saveStoreProducts } from "./store-data";

export interface ProductQueryParams {
  q?: string;
  category?: string;
  brands?: string[];
  maxPrice?: number;
  minRating?: number;
  inStockOnly?: boolean;
  dealsOnly?: boolean;
  includeDrafts?: boolean;
  status?: ProductStatus;
  sort?: "ai" | "price-asc" | "price-desc" | "rating" | "discount";
  page?: number;
  limit?: number;
}

export function computeStockStatus(count: number): Product["stockStatus"] {
  if (count <= 0) return "out_of_stock";
  if (count <= 5) return "low_stock";
  return "in_stock";
}

export function queryProducts(params: ProductQueryParams) {
  const products = getStoreProducts();
  const q = (params.q ?? "").trim().toLowerCase();
  const detectedBudget = q ? parseMaxPrice(q) : undefined;
  const maxCap = params.maxPrice ?? 100000;
  const effectiveMax = detectedBudget ? Math.min(maxCap, detectedBudget) : maxCap;

  const terms = q
    .replace(/[₹,?.!"]/g, " ")
    .split(/\s+/)
    .filter(
      (w) =>
        w.length > 1 &&
        !["under", "below", "best", "for", "with", "and", "the", "use"].includes(w) &&
        !/^\d+$/.test(w)
    );

  const filtered = products.filter((product) => {
    const productStatus = product.status ?? "active";
    if (!params.includeDrafts && productStatus !== "active") {
      return false;
    }
    if (params.status && productStatus !== params.status) {
      return false;
    }
    if (params.category && params.category !== "all" && product.category !== params.category) {
      return false;
    }
    if (params.brands && params.brands.length > 0 && !params.brands.includes(product.brand)) {
      return false;
    }
    if (product.price > effectiveMax) {
      return false;
    }
    if (params.minRating && product.rating < params.minRating) {
      return false;
    }
    if (params.inStockOnly && product.stockStatus === "out_of_stock") {
      return false;
    }
    if (params.dealsOnly && getDiscountPercent(product.price, product.originalPrice) < 25) {
      return false;
    }
    if (terms.length > 0) {
      const haystack = [
        product.name,
        product.brand,
        product.categoryLabel,
        product.shortDescription,
        ...product.tags,
      ]
        .join(" ")
        .toLowerCase();
      if (!terms.some((t) => haystack.includes(t))) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (params.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      case "discount":
        return (
          getDiscountPercent(b.price, b.originalPrice) -
          getDiscountPercent(a.price, a.originalPrice)
        );
      default:
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.rating - a.rating;
    }
  });

  const limit = Math.max(1, Math.min(50, params.limit ?? 12));
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.max(1, Math.min(totalPages, params.page ?? 1));
  const items = sorted.slice((page - 1) * limit, page * limit);

  return {
    items,
    total,
    page,
    totalPages,
    limit,
  };
}

export function getProductBySlug(slug: string): {
  product: Product | null;
  related: Product[];
} {
  const products = getStoreProducts();
  const product = products.find((p) => p.slug === slug) ?? null;
  if (!product) {
    return { product: null, related: [] };
  }
  const sameCategory = products.filter(
    (p) => p.category === product.category && p.id !== product.id
  );
  const others = products.filter(
    (p) => p.category !== product.category && p.id !== product.id
  );
  return {
    product,
    related: [...sameCategory, ...others].slice(0, 4),
  };
}

export interface CreateProductInput {
  name: string;
  sku?: string;
  status?: ProductStatus;
  brand: string;
  category: CategorySlug;
  price: number;
  originalPrice?: number;
  costPrice?: number;
  stockCount: number;
  image?: string;
  shortDescription: string;
  description?: string;
  aiReason?: string;
  tags?: string[];
  colors?: { name: string; hex: string }[];
  sizes?: string[];
  specs?: { label: string; value: string }[];
  featured?: boolean;
  recommended?: boolean;
}

export function createProduct(input: CreateProductInput): Product {
  const products = getStoreProducts();
  const baseSlug = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const slug = products.some((p) => p.slug === baseSlug)
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const categoryInfo = CATEGORIES.find((c) => c.slug === input.category);
  const stockCount = Math.max(0, Math.floor(input.stockCount));
  const price = Math.max(1, Math.round(input.price));
  const originalPrice = Math.max(price, Math.round(input.originalPrice ?? price * 1.25));
  const costPrice =
    input.costPrice !== undefined ? Math.max(0, Math.round(input.costPrice)) : Math.round(price * 0.58);
  const image = input.image?.trim() || categoryInfo?.image || "/images/product-backpack.jpg";
  const sku =
    input.sku?.trim() ||
    `SS-${input.category.slice(0, 3).toUpperCase()}-${String(products.length + 101)}`;

  const newProduct: Product = {
    id: `prod-${slug}`,
    slug,
    sku,
    status: input.status ?? "active",
    name: input.name.trim(),
    brand: input.brand.trim() || "ShopSense Select",
    category: input.category,
    categoryLabel: categoryInfo?.name ?? "Accessories",
    price,
    originalPrice,
    costPrice,
    rating: 4.7,
    reviewCount: 1,
    stockStatus: computeStockStatus(stockCount),
    stockCount,
    image,
    gallery: [image],
    shortDescription: input.shortDescription.trim(),
    description: input.description?.trim() || input.shortDescription.trim(),
    colors: input.colors?.length ? input.colors : [{ name: "Midnight Navy", hex: "#172554" }],
    sizes: input.sizes?.length ? input.sizes : undefined,
    specs: input.specs?.length
      ? input.specs
      : [
          { label: "Brand", value: input.brand.trim() || "ShopSense Select" },
          { label: "Category", value: categoryInfo?.name ?? "Accessories" },
          { label: "SKU", value: sku },
        ],
    tags: input.tags?.length
      ? input.tags
      : [input.category, ...input.name.toLowerCase().split(/\s+/)],
    featured: input.featured ?? true,
    recommended: input.recommended ?? false,
    aiReason:
      input.aiReason?.trim() ||
      `Newly added ${categoryInfo?.name ?? ""} pick verified for INR value.`,
    deliveryEstimate: "Free delivery in 2 days",
    aiReviewSummary: {
      sentimentPercent: 92,
      sentimentLabel: "Promising New Arrival",
      pros: ["Clean build quality and transparent INR pricing"],
      cons: ["Newly listed—more buyer reviews arriving soon"],
      summary: `${input.name.trim()} is a newly curated addition in ${categoryInfo?.name ?? "our catalog"}.`,
    },
    reviews: [],
  };

  saveStoreProducts([newProduct, ...products]);
  return newProduct;
}

export function updateProductBySlug(
  slug: string,
  patch: Partial<{
    name: string;
    sku: string;
    status: ProductStatus;
    brand: string;
    category: CategorySlug;
    price: number;
    originalPrice: number;
    costPrice: number;
    stockCount: number;
    image: string;
    shortDescription: string;
    description: string;
    aiReason: string;
    tags: string[];
    sizes: string[];
    specs: { label: string; value: string }[];
    featured: boolean;
    recommended: boolean;
  }>
): Product | null {
  const products = getStoreProducts();
  const idx = products.findIndex((p) => p.slug === slug);
  if (idx === -1) return null;

  const current = products[idx];
  const nextStock =
    patch.stockCount !== undefined
      ? Math.max(0, Math.floor(patch.stockCount))
      : current.stockCount;
  const nextPrice =
    patch.price !== undefined ? Math.max(1, Math.round(patch.price)) : current.price;
  const nextOriginal =
    patch.originalPrice !== undefined
      ? Math.max(nextPrice, Math.round(patch.originalPrice))
      : Math.max(nextPrice, current.originalPrice);

  const nextCategory = patch.category ?? current.category;
  const categoryInfo = CATEGORIES.find((c) => c.slug === nextCategory);

  const updated: Product = {
    ...current,
    name: patch.name?.trim() || current.name,
    sku: patch.sku?.trim() || current.sku,
    status: patch.status ?? current.status ?? "active",
    brand: patch.brand?.trim() || current.brand,
    category: nextCategory,
    categoryLabel: categoryInfo?.name ?? current.categoryLabel,
    price: nextPrice,
    originalPrice: nextOriginal,
    costPrice:
      patch.costPrice !== undefined
        ? Math.max(0, Math.round(patch.costPrice))
        : current.costPrice,
    stockCount: nextStock,
    stockStatus: computeStockStatus(nextStock),
    image: patch.image?.trim() || current.image,
    gallery: patch.image?.trim()
      ? [patch.image.trim(), ...current.gallery.filter((g) => g !== patch.image?.trim())]
      : current.gallery,
    shortDescription: patch.shortDescription?.trim() || current.shortDescription,
    description: patch.description?.trim() || current.description,
    aiReason: patch.aiReason?.trim() || current.aiReason,
    tags: patch.tags ?? current.tags,
    sizes: patch.sizes ?? current.sizes,
    specs: patch.specs ?? current.specs,
    featured: patch.featured ?? current.featured,
    recommended: patch.recommended ?? current.recommended,
  };

  const nextList = [...products];
  nextList[idx] = updated;
  saveStoreProducts(nextList);
  return updated;
}

export function bulkMutateProducts(
  slugs: string[],
  action: "set_active" | "set_draft" | "set_archived" | "feature" | "unfeature" | "delete"
): Product[] {
  const products = getStoreProducts();
  const slugSet = new Set(slugs);

  const nextProducts =
    action === "delete"
      ? products.filter((p) => !slugSet.has(p.slug))
      : products.map((p) => {
          if (!slugSet.has(p.slug)) return p;
          if (action === "set_active") return { ...p, status: "active" as ProductStatus };
          if (action === "set_draft") return { ...p, status: "draft" as ProductStatus };
          if (action === "set_archived") return { ...p, status: "archived" as ProductStatus };
          if (action === "feature") return { ...p, featured: true };
          if (action === "unfeature") return { ...p, featured: false };
          return p;
        });

  saveStoreProducts(nextProducts);
  return nextProducts;
}

export function deleteProductBySlug(slug: string): boolean {
  const products = getStoreProducts();
  const filtered = products.filter((p) => p.slug !== slug);
  if (filtered.length === products.length) return false;
  saveStoreProducts(filtered);
  return true;
}
