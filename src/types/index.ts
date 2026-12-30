export type CategorySlug =
  | "electronics"
  | "fashion"
  | "footwear"
  | "accessories"
  | "home-living"
  | "beauty";

export interface CategoryInfo {
  slug: CategorySlug;
  name: string;
  description: string;
  productCount: number;
  image: string;
  accentTag: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
  helpfulCount: number;
}

export interface AiReviewSummary {
  sentimentPercent: number;
  sentimentLabel: string;
  pros: string[];
  cons: string[];
  summary: string;
}

export type ProductStatus = "active" | "draft" | "archived";

export interface Product {
  id: string;
  slug: string;
  sku?: string;
  status?: ProductStatus;
  name: string;
  brand: string;
  category: CategorySlug;
  categoryLabel: string;
  price: number;
  originalPrice: number;
  costPrice?: number;
  rating: number;
  reviewCount: number;
  stockStatus: "in_stock" | "low_stock" | "out_of_stock";
  stockCount: number;
  image: string;
  gallery: string[];
  shortDescription: string;
  description: string;
  colors: ProductColor[];
  sizes?: string[];
  specs: { label: string; value: string }[];
  tags: string[];
  featured?: boolean;
  recommended?: boolean;
  aiReason: string;
  aiReviewSummary: AiReviewSummary;
  reviews: ProductReview[];
  deliveryEstimate: string;
}

export interface CartItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  price: number;
  originalPrice: number;
  quantity: number;
  selectedColor?: string;
  selectedSize?: string;
}

export type FulfillmentStatus = "unfulfilled" | "packed" | "shipped" | "delivered";

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  paymentMethod: "upi" | "card" | "netbanking";
  paymentLabel: string;
  paymentStatus: "Paid";
  fulfillmentStatus?: FulfillmentStatus;
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
  address: {
    street: string;
    apartment?: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: CartItem[];
  subtotal: number;
  gstAmount: number;
  deliveryCharge: number;
  totalAmount: number;
}

export interface StorefrontTestimonial {
  id: string;
  name: string;
  role: string;
  rating: number;
  product: string;
  quote: string;
}

export interface StorefrontContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroHighlight1: string;
  heroHighlight2: string;
  heroHighlight3: string;
  heroOverlayTitle1: string;
  heroOverlaySub1: string;
  heroOverlayTitle2: string;
  heroOverlaySub2: string;
  aiSearchEyebrow: string;
  aiSearchTitle: string;
  aiSearchPlaceholder: string;
  categoryTitle: string;
  categorySubtitle: string;
  featuredTitle: string;
  featuredSubtitle: string;
  recommendedBadge: string;
  recommendedTitle: string;
  recommendedSubtitle: string;
  promoTag: string;
  promoTitle: string;
  promoSubtitle: string;
  promoCta: string;
  promoSecondaryCta: string;
  promoStat1Value: string;
  promoStat1Label: string;
  promoStat2Value: string;
  promoStat2Label: string;
  promoStat3Value: string;
  promoStat3Label: string;
  promoStat4Value: string;
  promoStat4Label: string;
  reviewsTitle: string;
  reviewsSubtitle: string;
  footerTagline: string;
  aboutBadge: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutStoryTitle: string;
  aboutStoryBody: string;
  aboutMissionTitle: string;
  aboutMissionBody: string;
  aboutStat1Value: string;
  aboutStat1Label: string;
  aboutStat2Value: string;
  aboutStat2Label: string;
  aboutStat3Value: string;
  aboutStat3Label: string;
  brandName: string;
  navHomeLabel: string;
  navShopLabel: string;
  navCategoriesLabel: string;
  navAboutLabel: string;
  navAdminLabel: string;
  headerSearchPlaceholder: string;
  headerAiButtonLabel: string;
  headerCartLabel: string;
  footerSocial1: string;
  footerSocial2: string;
  footerSocial3: string;
  footerCol1Title: string;
  footerCol2Title: string;
  footerCol3Title: string;
  footerNewsletterTitle: string;
  footerNewsletterSubtitle: string;
  footerNewsletterCta: string;
  footerCopyright: string;
  footerTechNote: string;
  testimonials: StorefrontTestimonial[];
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  recommendations?: {
    product: Product;
    matchReason: string;
  }[];
}
