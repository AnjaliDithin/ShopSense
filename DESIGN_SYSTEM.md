# ShopSense AI – Design System & UI/UX Architecture

## 1. Visual Identity & Color Tokens

| Token | Hex | Role |
|---|---|---|
| Primary | `#172554` | Deep Navy — Primary CTAs, brand authority, promo surfaces |
| Accent | `#2563EB` | Electric Blue — AI indicators, active focus states, interactive links |
| Background | `#F8FAFC` | Off White — Page canvas |
| Surface | `#FFFFFF` | Pure White — Product cards, forms, modals, drawers |
| Primary Text | `#0F172A` | Dark Navy — Headings, INR pricing, primary copy |
| Secondary Text | `#64748B` | Slate Gray — Metadata, captions, breadcrumbs |
| Success | `#16A34A` | Green — Stock badges, verified purchases, positive AI sentiment |
| Border | `#E2E8F0` | Light Gray — 1px card strokes, dividers, inputs |

## 2. Typography Scale

- **Font Families**: `Inter` (UI, body, tabular INR numerals) and `DM Sans` (display headings).
- **Display Hero**: `48px` / `1.1` / `-0.025em` / `700`
- **Page Heading (H1)**: `32px–36px` / `1.2` / `-0.02em` / `700`
- **Section Heading (H2)**: `24px–28px` / `1.25` / `-0.015em` / `600`
- **Card Title (H3)**: `16px–18px` / `1.4` / `600`
- **Body**: `15px–16px` / `1.6` / `400`
- **Caption / Meta**: `12px–13px` / `1.4` / `500`
- **Pricing**: Tabular numerals (`font-variant-numeric: tabular-nums`) in INR (`₹`).

## 3. Radii, Borders & Elevation

- **Cards & Drawers**: `12px–16px` (`rounded-xl` / `rounded-2xl`)
- **Buttons & Inputs**: `10px–12px` (`rounded-xl`)
- **Badges & Chips**: `9999px` (`rounded-full`)
- **Surface Border**: `1px solid #E2E8F0`
- **Card Elevation**: `0 1px 2px rgba(15, 23, 42, 0.04)`, hover `0 12px 28px -8px rgba(15, 23, 42, 0.08)`

## 4. Responsive Breakpoints

- **Desktop (`1440px`)**: `max-w-[1360px]` centered container, 12-column mental grid, persistent catalog sidebar + 3-column product grid, 2-column checkout.
- **Tablet (`768px`)**: 2-column product grid, slide-over filter drawer, collapsible nav actions, touch-friendly `44px` controls.
- **Mobile (`375px`)**: 1-column or compact 2-column grid, bottom-sheet / slide-over AI assistant & cart drawers, full-width sticky checkout bar, zero horizontal overflow.

## 5. Component Inventory (17 Reusable Components)

1. `Header` (`src/components/layout/Header.tsx`)
2. `Footer` (`src/components/layout/Footer.tsx`)
3. `Button` (`src/components/ui/Button.tsx`)
4. `Input` / `Select` / `Textarea` (`src/components/ui/Input.tsx`)
5. `SearchBar` (`src/components/shop/SearchBar.tsx`)
6. `ProductCard` (`src/components/shop/ProductCard.tsx`)
7. `CategoryCard` (`src/components/shop/CategoryCard.tsx`)
8. `Rating` (`src/components/ui/Rating.tsx`)
9. `Price` (`src/components/ui/Price.tsx`)
10. `Badge` (`src/components/ui/Badge.tsx`)
11. `Modal` (`src/components/ui/Modal.tsx`)
12. `Drawer` (`src/components/ui/Drawer.tsx`)
13. `AiChatBubble` (`src/components/shop/AiChatBubble.tsx`)
14. `RecommendationCard` (`src/components/shop/RecommendationCard.tsx`)
15. `FormField` (`src/components/ui/Input.tsx`)
16. `Skeleton` (`src/components/ui/Skeleton.tsx`)
17. `EmptyState` (`src/components/ui/EmptyState.tsx`)

## 6. Interactive Prototype Flows

- `/` Homepage -> AI Smart Search / Suggestion Chip -> `/shop?q=...` or AI Assistant Drawer
- `/` Homepage -> Category Card -> `/shop?category=...`
- `/shop` Catalog -> Multi-facet Sidebar / Mobile Filter Drawer -> `/products/[slug]`
- `/products/[slug]` PDP -> Variant + Quantity -> `Add to Cart` (Cart Drawer) or `Buy Now` (`/checkout`)
- Global Floating AI Button / Header AI Button -> Slide-over AI Shopping Assistant -> Inline `Add to Cart`
- `/cart` or Cart Drawer -> `/checkout` -> Razorpay-ready Payment Method Selection -> `/order-confirmation`
- `/design-system` -> Complete live interactive Style Guide & Component Library
