"use client";

import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { PRODUCTS } from "@/data/catalog";
import { runAiSmartSearch } from "@/lib/ai-search";
import { calculateCartTotals } from "@/lib/format";
import { AiChatMessage, CartItem, OrderRecord, Product } from "@/types";

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  cartCount: number;
  totals: ReturnType<typeof calculateCartTotals>;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isAiOpen: boolean;
  setAiOpen: (open: boolean) => void;
  openAiWithPrompt: (prompt?: string) => void;
  addToCart: (
    product: Product,
    options?: { quantity?: number; color?: string; size?: string; openDrawer?: boolean }
  ) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  aiMessages: AiChatMessage[];
  isAiTyping: boolean;
  sendAiMessage: (text: string) => void;
  resetAiChat: () => void;
  lastOrder: OrderRecord;
  placeOrder: (order: OrderRecord) => void;
  toastMessage: string | null;
  dismissToast: () => void;
  quickViewProduct: Product | null;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
}

const DEFAULT_CART: CartItem[] = [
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
  {
    id: "prod-serum-verre__30ml Frosted Dropper__default",
    productId: "prod-serum-verre",
    slug: "verre-peptide-barrier-serum",
    name: "Verre Peptide Barrier Repair Serum (30ml)",
    brand: "Verre Botanics",
    image: "/images/product-serum.jpg",
    price: 1650,
    originalPrice: 2200,
    quantity: 1,
    selectedColor: "30ml Frosted Dropper",
  },
];

const INITIAL_AI_MESSAGES: AiChatMessage[] = [
  {
    id: "ai-welcome",
    role: "assistant",
    content:
      "Hi! I'm your ShopSense AI Shopping Companion. Tell me what you're looking for—including your budget in ₹, use case, or style—and I'll curate the best options from our catalog.",
    timestamp: "Just now",
  },
];

const FALLBACK_ORDER: OrderRecord = {
  orderNumber: "SS-2026-84920",
  createdAt: "27 Nov 2026, 03:45 PM",
  paymentMethod: "upi",
  paymentLabel: "UPI (Razorpay Planned Integration)",
  paymentStatus: "Paid",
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
  items: DEFAULT_CART,
  ...calculateCartTotals(DEFAULT_CART),
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(DEFAULT_CART);
  const [wishlist, setWishlist] = useState<string[]>([
    "prod-headphones-aether",
    "prod-shoes-aerostride",
  ]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isAiOpen, setAiOpen] = useState(false);
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>(INITIAL_AI_MESSAGES);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderRecord>(FALLBACK_ORDER);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const openQuickView = useCallback((product: Product) => {
    setQuickViewProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setQuickViewProduct(null);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const addToCart = useCallback(
    (
      product: Product,
      options?: { quantity?: number; color?: string; size?: string; openDrawer?: boolean }
    ) => {
      if (product.stockStatus === "out_of_stock") {
        showToast("This item is currently out of stock.");
        return;
      }
      const quantity = options?.quantity ?? 1;
      const color = options?.color ?? product.colors[0]?.name;
      const size = options?.size ?? product.sizes?.[0];
      const itemId = `${product.id}__${color ?? "default"}__${size ?? "default"}`;

      setCart((prev) => {
        const existing = prev.find((i) => i.id === itemId);
        if (existing) {
          return prev.map((i) =>
            i.id === itemId ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [
          ...prev,
          {
            id: itemId,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            image: product.image,
            price: product.price,
            originalPrice: product.originalPrice,
            quantity,
            selectedColor: color,
            selectedSize: size,
          },
        ];
      });

      if (options?.openDrawer) {
        setCartOpen(true);
      } else {
        showToast(`Added "${product.name}" to cart`);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback((itemId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.id !== itemId));
      return;
    }
    setCart((prev) => prev.map((i) => (i.id === itemId ? { ...i, quantity } : i)));
  }, []);

  const removeFromCart = useCallback((itemId: string) => {
    setCart((prev) => prev.filter((i) => i.id !== itemId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const product = PRODUCTS.find((p) => p.id === productId);
        if (exists) {
          showToast(`Removed ${product?.name ?? "item"} from wishlist`);
          return prev.filter((id) => id !== productId);
        }
        showToast(`Saved ${product?.name ?? "item"} to wishlist`);
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const sendAiMessage = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMessage: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: "Just now",
    };

    setAiMessages((prev) => [...prev, userMessage]);
    setIsAiTyping(true);

    fetch("/api/ai/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: trimmed }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error("AI endpoint failed");
        return (await res.json()) as {
          reply: string;
          recommendations: { product: Product; matchReason: string }[];
        };
      })
      .then((data) => {
        setAiMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: "assistant",
            content: data.reply,
            timestamp: "Just now",
            recommendations: data.recommendations,
          },
        ]);
      })
      .catch(() => {
        const result = runAiSmartSearch(trimmed);
        setAiMessages((prev) => [
          ...prev,
          {
            id: `ai-${Date.now()}`,
            role: "assistant",
            content: result.summary,
            timestamp: "Just now",
            recommendations: result.products.map((product) => ({
              product,
              matchReason: product.aiReason,
            })),
          },
        ]);
      })
      .finally(() => {
        setIsAiTyping(false);
      });
  }, []);

  const openAiWithPrompt = useCallback(
    (prompt?: string) => {
      setAiOpen(true);
      if (prompt && prompt.trim()) {
        sendAiMessage(prompt);
      }
    },
    [sendAiMessage]
  );

  const resetAiChat = useCallback(() => {
    setAiMessages(INITIAL_AI_MESSAGES);
    setIsAiTyping(false);
  }, []);

  const placeOrder = useCallback((order: OrderRecord) => {
    setLastOrder(order);
    setCart([]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totals = useMemo(() => calculateCartTotals(cart), [cart]);

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      cartCount,
      totals,
      isCartOpen,
      setCartOpen,
      isAiOpen,
      setAiOpen,
      openAiWithPrompt,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      aiMessages,
      isAiTyping,
      sendAiMessage,
      resetAiChat,
      lastOrder,
      placeOrder,
      toastMessage,
      dismissToast,
      quickViewProduct,
      openQuickView,
      closeQuickView,
    }),
    [
      cart,
      wishlist,
      cartCount,
      totals,
      isCartOpen,
      isAiOpen,
      openAiWithPrompt,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      aiMessages,
      isAiTyping,
      sendAiMessage,
      resetAiChat,
      lastOrder,
      placeOrder,
      toastMessage,
      dismissToast,
      quickViewProduct,
      openQuickView,
      closeQuickView,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
