"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Package,
  Pencil,
  ShoppingBag,
  Sparkles,
  User,
} from "lucide-react";
import { CATEGORIES } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { useCms } from "@/context/CmsContext";
import { EditableText } from "@/components/cms/EditableText";
import { SearchBar } from "@/components/shop/SearchBar";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlist, setCartOpen, openAiWithPrompt } = useStore();
  const { storefront, updateStorefront, openVisualEditor, isAdminAuthed, editMode } =
    useCms();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const handleHeaderSearch = (query: string) => {
    if (!query) {
      router.push("/shop");
      return;
    }
    router.push(`/shop?q=${encodeURIComponent(query)}`);
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium transition-colors ${
      active ? "text-white underline underline-offset-8 decoration-2" : "text-zinc-300 hover:text-white"
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/12 bg-[#050814]/92 text-white backdrop-blur-xl">
        <div className="mx-auto max-w-[1620px] px-3 sm:px-8 lg:px-14">
          <div className="flex h-16 items-center justify-between gap-2 sm:gap-4">
            {/* Left: Mobile toggle + Logo */}
            <div className="flex min-w-0 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/15 text-white hover:bg-white/10 lg:hidden cursor-pointer sm:h-10 sm:w-10"
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link href="/" className="flex items-center gap-2 shrink-0">
                <span className="flex h-8 w-8 items-center justify-center bg-white text-[#09090B] shadow-xs sm:h-9 sm:w-9">
                  <Sparkles className="h-4 w-4 text-[#09090B]" />
                </span>
                <span className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
                  ShopSense
                </span>
              </Link>
            </div>

            {/* Center Nav (Desktop) */}
            <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
              <Link href="/" className={navLinkClass(pathname === "/")}>
                <EditableText
                  value={storefront.navHomeLabel}
                  onSave={(val) => updateStorefront({ navHomeLabel: val })}
                  lightSurface
                />
              </Link>
              <Link href="/shop" className={navLinkClass(pathname === "/shop")}>
                <EditableText
                  value={storefront.navShopLabel}
                  onSave={(val) => updateStorefront({ navShopLabel: val })}
                  lightSurface
                />
              </Link>

              <div
                className="relative"
                onMouseEnter={() => setCategoriesOpen(true)}
                onMouseLeave={() => setCategoriesOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setCategoriesOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-sm font-medium text-zinc-300 hover:text-white cursor-pointer"
                >
                  <EditableText
                    value={storefront.navCategoriesLabel}
                    onSave={(val) => updateStorefront({ navCategoriesLabel: val })}
                    lightSurface
                  />
                  <ChevronDown className="h-3.5 w-3.5 text-zinc-400" />
                </button>
                {categoriesOpen && (
                  <div className="absolute left-0 top-full pt-2 w-64">
                    <div className="rounded-2xl border border-white/15 bg-[#111113] p-2 shadow-2xl">
                      {CATEGORIES.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/shop?category=${cat.slug}`}
                          onClick={() => setCategoriesOpen(false)}
                          className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-white hover:bg-white/10"
                        >
                          <span className="font-medium">{cat.name}</span>
                          <span className="text-xs text-zinc-400">{cat.productCount}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/about"
                className={navLinkClass(pathname === "/about")}
              >
                <EditableText
                  value={storefront.navAboutLabel}
                  onSave={(val) => updateStorefront({ navAboutLabel: val })}
                  lightSurface
                />
              </Link>
              <Link
                href="/admin"
                className={navLinkClass(pathname === "/admin")}
              >
                <EditableText
                  value={storefront.navAdminLabel}
                  onSave={(val) => updateStorefront({ navAdminLabel: val })}
                  lightSurface
                />
              </Link>
            </nav>

            {/* Large Search (Desktop & Tablet) */}
            <div className="hidden flex-1 max-w-md md:block">
              <SearchBar
                variant="header"
                dark
                placeholder={storefront.headerSearchPlaceholder}
                onSearch={handleHeaderSearch}
                showSuggestions={false}
              />
            </div>

            {/* Right Actions */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={openVisualEditor}
                title={
                  isAdminAuthed
                    ? editMode
                      ? "Exit Live Edit Mode"
                      : "Enable Live Page Editing"
                    : "Unlock Secure Live Page Editing"
                }
                className={`hidden sm:inline-flex h-10 items-center gap-1.5 border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  editMode && isAdminAuthed
                    ? "border-white bg-white text-[#09090B]"
                    : "border-white/15 bg-white/6 text-white hover:border-white/50 hover:bg-white/12"
                }`}
              >
                <Pencil className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">
                  {editMode && isAdminAuthed ? "Editing Live" : "Live Edit"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => openAiWithPrompt()}
                className="hidden sm:inline-flex h-10 items-center gap-1.5 border border-white/20 bg-white/10 px-3 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-[#09090B] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Concierge</span>
              </button>

              <button
                type="button"
                onClick={() => setAccountOpen(true)}
                aria-label="Account"
                className="flex h-9 w-9 items-center justify-center text-white transition-colors hover:bg-white/10 cursor-pointer sm:h-10 sm:w-10"
              >
                <User className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>

              <Link
                href="/wishlist"
                aria-label={`Wishlist (${wishlist.length} items)`}
                className="relative flex h-9 w-9 items-center justify-center text-white transition-colors hover:bg-white/10 sm:h-10 sm:w-10"
              >
                <Heart className="h-4 w-4 sm:h-5 sm:w-5" />
                {wishlist.length > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center bg-white px-1 text-[10px] font-bold text-[#09090B] tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Shopping cart (${cartCount} items)`}
                className="relative flex h-9 items-center gap-1.5 border border-white/20 bg-white/8 px-2 text-white transition-colors hover:border-white/50 hover:bg-white/15 cursor-pointer sm:h-10 sm:gap-2 sm:px-3"
              >
                <ShoppingBag className="h-4 w-4 text-white" />
                <span className="hidden text-xs font-semibold sm:inline">Cart</span>
                <span className="flex h-5 min-w-5 items-center justify-center bg-white px-1.5 text-[11px] font-bold text-[#09090B] tabular-nums">
                  {cartCount}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="pb-3 md:hidden">
            <SearchBar
              variant="header"
              dark
              placeholder="Search curated products..."
              onSearch={handleHeaderSearch}
              showSuggestions={false}
            />
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        widthClass="max-w-xs"
        title={
          <span className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#09090B]" />
            ShopSense
          </span>
        }
      >
        <div className="space-y-6">
          <div className="space-y-1">
            {[
              { href: "/", label: "Home" },
              { href: "/shop", label: "All Products" },
              { href: "/about", label: "About Us" },
              { href: "/wishlist", label: `Wishlist (${wishlist.length})` },
              { href: "/cart", label: `Shopping Cart (${cartCount})` },
              { href: "/admin", label: "Backend Admin Dashboard" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#0F172A] hover:bg-[#F8FAFC] hover:text-[#2563EB]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div>
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-[#64748B]">
              Categories
            </p>
            <div className="mt-2 space-y-1">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/shop?category=${cat.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2 text-sm text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  <span>{cat.name}</span>
                  <span className="text-xs text-[#64748B]">{cat.productCount}</span>
                </Link>
              ))}
            </div>
          </div>

          <Button
            variant="accent"
            fullWidth
            onClick={() => {
              setMobileMenuOpen(false);
              openAiWithPrompt();
            }}
          >
            <Sparkles className="h-4 w-4" />
            Product Concierge
          </Button>
          <Button
            variant="outline"
            fullWidth
            onClick={() => {
              setMobileMenuOpen(false);
              openVisualEditor();
            }}
          >
            <Pencil className="h-4 w-4 text-[#2563EB]" />
            {editMode && isAdminAuthed ? "Exit Live Edit Mode" : "Live Edit Homepage"}
          </Button>
        </div>
      </Drawer>

      {/* Account Preview Modal */}
      <Modal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        title="ShopSense Account"
        subtitle="Signed in as Aarav Sethi • Bengaluru"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-[#0F172A]">Aarav Sethi</p>
                <p className="text-xs text-[#64748B]">aarav.sethi@example.in</p>
              </div>
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
                Smart Plus
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/order-confirmation"
              onClick={() => setAccountOpen(false)}
              className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] p-3 text-sm font-medium text-[#0F172A] hover:border-[#2563EB]"
            >
              <Package className="h-4 w-4 text-[#2563EB]" />
              Recent Order
            </Link>
            <Link
              href="/wishlist"
              onClick={() => setAccountOpen(false)}
              className="flex items-center gap-2.5 rounded-xl border border-[#E2E8F0] p-3 text-sm font-medium text-[#0F172A] hover:border-[#2563EB]"
            >
              <Heart className="h-4 w-4 text-[#2563EB]" />
              Wishlist ({wishlist.length})
            </Link>
          </div>

          <div className="border-t border-[#E2E8F0] pt-4">
            <Button
              variant="outline"
              fullWidth
              onClick={() => {
                setAccountOpen(false);
                openVisualEditor();
              }}
            >
              <Pencil className="h-4 w-4 text-[#2563EB]" />
              {isAdminAuthed
                ? editMode
                  ? "Exit Inline Page Editing"
                  : "Enable Inline Page Editing"
                : "Admin Inline Page Editor"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
