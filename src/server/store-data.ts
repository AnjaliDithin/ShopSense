import fs from "fs";
import path from "path";
import { PRODUCTS, TESTIMONIALS } from "@/data/catalog";
import { calculateCartTotals } from "@/lib/format";
import { OrderRecord, Product, StorefrontContent } from "@/types";

interface PersistedDb {
  products: Product[];
  orders: OrderRecord[];
  storefront: StorefrontContent;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "store.json");

export const DEFAULT_STOREFRONT: StorefrontContent = {
  heroBadge: "Curated Smart Commerce",
  heroTitle: "Shopping Smarter Starts Here.",
  heroSubtitle:
    "Curated essentials across studio audio, performance footwear, daily carry, and architectural workspace gear.",
  heroPrimaryCta: "Explore Products",
  heroSecondaryCta: "Product Guide",
  heroHighlight1: "Curated Product Search",
  heroHighlight2: "Free Delivery above ₹999",
  heroHighlight3: "Verified Buyer Reviews",
  heroOverlayTitle1: "Match Score: 96%",
  heroOverlaySub1: "Curated for daily comfort",
  heroOverlayTitle2: "4.8★ Verified Rating",
  heroOverlaySub2: "Tested by real buyers",
  aiSearchEyebrow: "Product Finder",
  aiSearchTitle: "Find the right product by style & need",
  aiSearchPlaceholder: "Describe what you're looking for...",
  categoryTitle: "Shop by Category",
  categorySubtitle:
    "Curated essentials engineered for daily clarity and lasting quality.",
  featuredTitle: "Featured Products",
  featuredSubtitle:
    "Top-rated studio essentials crafted for daily performance.",
  recommendedBadge: "Personalized AI Picks",
  recommendedTitle: "Recommended for You",
  recommendedSubtitle:
    "Matched to high-utility daily carry, travel comfort, and verified durability.",
  promoTag: "Smart Workspace & Commute Event",
  promoTitle: "Save up to 35% on Commuter Gear & Studio Audio.",
  promoSubtitle:
    "Upgrade your daily workflow with waterproof laptop packs, adaptive ANC headphones, and glare-free architectural lighting—backed by 7-day easy returns and GST invoices.",
  promoCta: "Shop Smart Deals",
  promoSecondaryCta: "Ask AI for Deals",
  promoStat1Value: "₹2,299",
  promoStat1Label: 'Kanso Waterproof 16" Pack',
  promoStat2Value: "45dB ANC",
  promoStat2Label: "Aether Travel Headphones",
  promoStat3Value: "4.8★",
  promoStat3Label: "Average Verified Rating",
  promoStat4Value: "0 ₹",
  promoStat4Label: "Delivery on orders ₹999+",
  reviewsTitle: "Trusted by Smart Shoppers Across India",
  reviewsSubtitle:
    "Real feedback on AI product matching, honest review summaries, and delivery speed.",
  footerTagline:
    "Intelligent online shopping built for clarity. Discover verified products, honest AI review summaries, and instant budget-matched curation across India.",
  aboutBadge: "Our Story & Mission",
  aboutTitle: "Commerce Built Around Clarity, Not Clutter.",
  aboutSubtitle:
    "ShopSense AI combines minimalist visual calm, transparent INR pricing, and AI-powered buyer guidance so every purchase feels confident.",
  aboutStoryTitle: "Why We Built ShopSense AI",
  aboutStoryBody:
    "Online shopping often forces buyers to dig through hundreds of sponsored listings and noisy reviews. We built ShopSense AI in Bengaluru to simplify discovery—pairing natural-language intent search with honest AI review pros, cons, and curated everyday essentials.",
  aboutMissionTitle: "Our Product & Design Principles",
  aboutMissionBody:
    "Every product in our catalog is vetted for daily durability, fair INR value, and verified customer sentiment—backed by fast pan-India delivery and transparent GST invoicing.",
  aboutStat1Value: "6",
  aboutStat1Label: "Curated Lifestyle Categories",
  aboutStat2Value: "94%",
  aboutStat2Label: "Verified Buyer Sentiment",
  aboutStat3Value: "24h",
  aboutStat3Label: "Express Metro Dispatch",
  brandName: "ShopSense",
  navHomeLabel: "Home",
  navShopLabel: "Shop",
  navCategoriesLabel: "Categories",
  navAboutLabel: "About",
  navAdminLabel: "Admin",
  headerSearchPlaceholder: "Search curated products...",
  headerAiButtonLabel: "Concierge",
  headerCartLabel: "Cart",
  footerSocial1: "X / Twitter",
  footerSocial2: "Instagram",
  footerSocial3: "LinkedIn",
  footerCol1Title: "Shopping",
  footerCol2Title: "Support",
  footerCol3Title: "Policies",
  footerNewsletterTitle: "Smart Drops Newsletter",
  footerNewsletterSubtitle:
    "Weekly curated drops and studio essentials—zero spam.",
  footerNewsletterCta: "Join",
  footerCopyright:
    "© 2026 ShopSense Technologies Pvt. Ltd.",
  footerTechNote: "Next.js App Router & TypeScript",
  testimonials: TESTIMONIALS,
};

const SEED_ORDER: OrderRecord = {
  orderNumber: "SS-2026-84920",
  createdAt: "27 Nov 2026, 03:45 PM",
  paymentMethod: "upi",
  paymentLabel: "UPI (Razorpay Verified)",
  paymentStatus: "Paid",
  fulfillmentStatus: "packed",
  customer: {
    fullName: "Aarav Sethi",
    email: "aarav.sethi@example.in",
    phone: "+91 98450 12345",
  },
  address: {
    street: "42, 12th Main Road, Indiranagar",
    apartment: "Suite 4B, Horizon Residency",
    city: "Bengaluru",
    state: "Karnataka",
    pincode: "560038",
  },
  items: [
    {
      id: "prod-backpack-kanso__Deep Navy__default",
      productId: "prod-backpack-kanso",
      slug: "kanso-waterproof-laptop-backpack",
      name: 'Kanso Waterproof Laptop Backpack (16")',
      brand: "Kanso Carry",
      image: "/images/product-backpack.jpg",
      price: 2299,
      originalPrice: 3499,
      quantity: 1,
      selectedColor: "Deep Navy",
    },
  ],
  ...calculateCartTotals([{ price: 2299, quantity: 1 }]),
};

// GO-LIVE (Database): Currently persists to local data/store.json + memory.
// For multi-instance / serverless production (Vercel), replace readDb/writeDb with PostgreSQL (db/schema.sql) via Prisma/Drizzle using DATABASE_URL.
let memoryDb: PersistedDb | null = null;
let lastLoadedMtime = 0;

function readDb(): PersistedDb {
  try {
    if (fs.existsSync(DB_FILE)) {
      const mtime = fs.statSync(DB_FILE).mtimeMs;
      if (memoryDb && mtime === lastLoadedMtime) {
        return memoryDb;
      }
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<PersistedDb>;
      if (Array.isArray(parsed.products) && parsed.products.length > 0) {
        memoryDb = {
          products: parsed.products,
          orders:
            Array.isArray(parsed.orders) && parsed.orders.length > 0
              ? parsed.orders
              : [SEED_ORDER],
          storefront: {
            ...DEFAULT_STOREFRONT,
            ...(parsed.storefront ?? {}),
            testimonials:
              parsed.storefront?.testimonials ?? DEFAULT_STOREFRONT.testimonials,
          },
        };
        lastLoadedMtime = mtime;
        return memoryDb;
      }
    }
  } catch {
    if (memoryDb) return memoryDb;
  }

  if (memoryDb) return memoryDb;

  memoryDb = {
    products: PRODUCTS.map((p) => ({ ...p })),
    orders: [SEED_ORDER],
    storefront: DEFAULT_STOREFRONT,
  };
  writeDb(memoryDb);
  return memoryDb;
}

function writeDb(db: PersistedDb) {
  memoryDb = db;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), "utf8");
    lastLoadedMtime = fs.statSync(DB_FILE).mtimeMs;
  } catch {
    // Keep in-memory state if filesystem is read-only
  }
}

export function getStoreProducts(): Product[] {
  return readDb().products;
}

export function saveStoreProducts(products: Product[]) {
  const db = readDb();
  writeDb({ ...db, products });
}

export function getStoreOrders(): OrderRecord[] {
  return readDb().orders;
}

export function addStoreOrder(order: OrderRecord) {
  const db = readDb();
  writeDb({ ...db, orders: [order, ...db.orders] });
}

export function saveStoreOrders(orders: OrderRecord[]) {
  const db = readDb();
  writeDb({ ...db, orders });
}

export function getStorefrontContent(): StorefrontContent {
  return readDb().storefront;
}

export function updateStorefrontContent(
  patch: Partial<StorefrontContent>
): StorefrontContent {
  const db = readDb();
  const next: StorefrontContent = {
    ...db.storefront,
    ...patch,
    testimonials: patch.testimonials ?? db.storefront.testimonials,
  };
  writeDb({ ...db, storefront: next });
  return next;
}
