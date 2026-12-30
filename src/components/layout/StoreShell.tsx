"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CartDrawer } from "./CartDrawer";
import { AiAssistantDrawer } from "./AiAssistantDrawer";
import { InlineEditControls } from "@/components/cms/InlineEditControls";
import { QuickViewModal } from "@/components/shop/QuickViewModal";

export function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { toastMessage, dismissToast, quickViewProduct, closeQuickView } = useStore();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) {
    return <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">{children}</div>;
  }

  return (
    <div className="ss-sharp-theme flex min-h-screen flex-col overflow-x-clip bg-white text-[#09090B]">
      <Header />
      <main className="flex-1 overflow-x-clip">{children}</main>
      <Footer />
      <CartDrawer />
      <AiAssistantDrawer />
      <QuickViewModal
        key={quickViewProduct?.id ?? "quick-view-closed"}
        product={quickViewProduct}
        onClose={closeQuickView}
      />
      <InlineEditControls />

      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 border border-white/20 bg-black px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-white" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="ml-1 p-0.5 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
