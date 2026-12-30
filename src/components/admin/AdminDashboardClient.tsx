"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  FolderKanban,
  IndianRupee,
  Layers,
  LayoutDashboard,
  Lock,
  Menu,
  Package,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
  Users,
} from "lucide-react";
import { CATEGORIES } from "@/data/catalog";
import { formatINR, getDiscountPercent } from "@/lib/format";
import { useCms } from "@/context/CmsContext";
import {
  CategorySlug,
  FulfillmentStatus,
  OrderRecord,
  Product,
  ProductStatus,
  StorefrontContent,
} from "@/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Drawer";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

type AdminSection =
  | "overview"
  | "products"
  | "inventory"
  | "collections"
  | "orders"
  | "customers"
  | "content"
  | "api";

const STUDIO_IMAGES = [
  { label: "Wireless Headphones", value: "/images/product-headphones.jpg" },
  { label: "Navy Laptop Backpack", value: "/images/product-backpack.jpg" },
  { label: "Charcoal Office Backpack", value: "/images/product-backpack-charcoal.jpg" },
  { label: "Black Executive Backpack", value: "/images/product-backpack-black.jpg" },
  { label: "Running Shoes (Navy)", value: "/images/product-shoes.jpg" },
  { label: "Running Shoes (White)", value: "/images/product-shoes-white.jpg" },
  { label: "Titanium Smartwatch", value: "/images/product-watch.jpg" },
  { label: "Pearl Wireless Earbuds", value: "/images/product-earbuds.jpg" },
  { label: "Technical Overshirt", value: "/images/product-jacket.jpg" },
  { label: "LED Desk Lamp", value: "/images/product-lamp.jpg" },
  { label: "Peptide Skincare Serum", value: "/images/product-serum.jpg" },
];

interface HealthInfo {
  status: string;
  integrations: {
    database: string;
    ai: string;
    razorpay: string;
  };
}

interface ProductFormState {
  name: string;
  sku: string;
  status: ProductStatus;
  brand: string;
  category: CategorySlug;
  price: string;
  originalPrice: string;
  costPrice: string;
  stockCount: string;
  image: string;
  sizes: string;
  tags: string;
  shortDescription: string;
  description: string;
  aiReason: string;
  featured: boolean;
  recommended: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: "",
  sku: "",
  status: "active",
  brand: "",
  category: "accessories",
  price: "2499",
  originalPrice: "3499",
  costPrice: "1450",
  stockCount: "15",
  image: "/images/product-backpack.jpg",
  sizes: "",
  tags: "",
  shortDescription: "",
  description: "",
  aiReason: "",
  featured: true,
  recommended: false,
};

const SAMPLE_CSV = `Name,Brand,Category,Price,MRP,Stock,Description
Minimal Desk Mat XL,Nordic Line,home-living,1299,1899,24,Water-resistant vegan wool desk mat for clean setups
Travel USB-C GaN Charger 65W,Aether Audio,electronics,2199,2999,18,Compact 3-port fast laptop & phone charger`;

export function AdminDashboardClient({
  initialProducts,
  initialOrders,
}: {
  initialProducts: Product[];
  initialOrders: OrderRecord[];
}) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [orders, setOrders] = useState<OrderRecord[]>(initialOrders);
  const [health, setHealth] = useState<HealthInfo | null>(null);
  const { storefront, isAdminAuthed, unlockAdmin, lockAdmin, updateStorefront } =
    useCms();

  const [cmsDraft, setCmsDraft] = useState<StorefrontContent>(storefront);
  const [cmsPasscode, setCmsPasscode] = useState("");
  const [cmsAuthError, setCmsAuthError] = useState<string | null>(null);
  const [cmsSaving, setCmsSaving] = useState(false);

  const [section, setSection] = useState<AdminSection>("products");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Filters & Selection
  const [search, setSearch] = useState("");
  const [statusTab, setStatusTab] = useState<"all" | ProductStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);

  // Inventory inline edits
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [importCsv, setImportCsv] = useState(SAMPLE_CSV);
  const [importing, setImporting] = useState(false);

  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [apiOutput, setApiOutput] = useState<string>("");
  const [apiLoading, setApiLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: HealthInfo | null) => {
        if (!cancelled && data) setHealth(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const total = products.length;
    const activeCount = products.filter((p) => (p.status ?? "active") === "active").length;
    const draftCount = products.filter((p) => p.status === "draft").length;
    const lowOrOut = products.filter((p) => p.stockStatus !== "in_stock").length;
    const totalUnits = products.reduce((sum, p) => sum + p.stockCount, 0);
    const inventoryValue = products.reduce((sum, p) => sum + p.price * p.stockCount, 0);
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const avgOrderValue =
      orders.length > 0 ? Math.round(totalRevenue / orders.length) : 0;

    return {
      total,
      activeCount,
      draftCount,
      lowOrOut,
      totalUnits,
      inventoryValue,
      totalRevenue,
      avgOrderValue,
      orderCount: orders.length,
    };
  }, [products, orders]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const pStatus = p.status ?? "active";
      if (statusTab !== "all" && pStatus !== statusTab) return false;
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.brand} ${p.sku ?? ""} ${p.slug} ${p.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, statusTab, categoryFilter]);

  const customers = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        email: string;
        phone: string;
        city: string;
        ordersCount: number;
        totalSpent: number;
        lastOrder: string;
      }
    >();

    for (const order of orders) {
      const key = order.customer.email.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.ordersCount += 1;
        existing.totalSpent += order.totalAmount;
      } else {
        map.set(key, {
          name: order.customer.fullName,
          email: order.customer.email,
          phone: order.customer.phone,
          city: `${order.address.city}, ${order.address.state}`,
          ordersCount: 1,
          totalSpent: order.totalAmount,
          lastOrder: order.orderNumber,
        });
      }
    }

    return Array.from(map.values());
  }, [orders]);

  // Margin calculator inside product form
  const formEconomics = useMemo(() => {
    const sell = Number(form.price) || 0;
    const cost = Number(form.costPrice) || 0;
    const profit = Math.max(0, sell - cost);
    const margin = sell > 0 ? Math.round((profit / sell) * 100) : 0;
    return { profit, margin };
  }, [form.price, form.costPrice]);

  const toggleSelectAll = () => {
    if (selectedSlugs.length === filteredProducts.length) {
      setSelectedSlugs([]);
    } else {
      setSelectedSlugs(filteredProducts.map((p) => p.slug));
    }
  };

  const toggleSelectOne = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const runBulkAction = async (
    action: "set_active" | "set_draft" | "set_archived" | "feature" | "unfeature" | "delete"
  ) => {
    if (selectedSlugs.length === 0) return;
    const res = await fetch("/api/products/bulk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slugs: selectedSlugs, action }),
    });
    if (res.ok) {
      const data = (await res.json()) as { products: Product[] };
      setProducts(data.products);
      notify(`Updated ${selectedSlugs.length} selected product(s)`);
      setSelectedSlugs([]);
    }
  };

  const openCreateModal = () => {
    setEditingSlug(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingSlug(product.slug);
    setForm({
      name: product.name,
      sku: product.sku ?? `SS-${product.category.slice(0, 3).toUpperCase()}-100`,
      status: product.status ?? "active",
      brand: product.brand,
      category: product.category,
      price: String(product.price),
      originalPrice: String(product.originalPrice),
      costPrice: String(product.costPrice ?? Math.round(product.price * 0.58)),
      stockCount: String(product.stockCount),
      image: product.image,
      sizes: product.sizes?.join(", ") ?? "",
      tags: product.tags.join(", "),
      shortDescription: product.shortDescription,
      description: product.description,
      aiReason: product.aiReason,
      featured: Boolean(product.featured),
      recommended: Boolean(product.recommended),
    });
    setFormError(null);
    setFormOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.shortDescription.trim()) {
      setFormError("Product title and short description are required.");
      return;
    }

    setSaving(true);
    setFormError(null);

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim() || undefined,
      status: form.status,
      brand: form.brand.trim() || "ShopSense Select",
      category: form.category,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice) || Number(form.price),
      costPrice: Number(form.costPrice) || undefined,
      stockCount: Number(form.stockCount),
      image: form.image,
      sizes: form.sizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim() || form.shortDescription.trim(),
      aiReason: form.aiReason.trim() || undefined,
      featured: form.featured,
      recommended: form.recommended,
    };

    try {
      const res = await fetch(
        editingSlug ? `/api/products/${encodeURIComponent(editingSlug)}` : "/api/products",
        {
          method: editingSlug ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || "Failed to save product");
      }

      const data = (await res.json()) as { product: Product };
      if (editingSlug) {
        setProducts((prev) =>
          prev.map((p) => (p.slug === editingSlug ? data.product : p))
        );
        notify(`Saved changes to "${data.product.name}"`);
      } else {
        setProducts((prev) => [data.product, ...prev]);
        notify(`Created "${data.product.name}"`);
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const quickPatchProduct = async (
    product: Product,
    patch: Partial<{
      stockCount: number;
      status: ProductStatus;
      featured: boolean;
      recommended: boolean;
    }>,
    message: string
  ) => {
    const res = await fetch(`/api/products/${encodeURIComponent(product.slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const { product: updated } = (await res.json()) as { product: Product };
      setProducts((prev) => prev.map((p) => (p.slug === product.slug ? updated : p)));
      notify(message);
    }
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    const slug = deleteTarget.slug;
    const name = deleteTarget.name;
    const res = await fetch(`/api/products/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.slug !== slug));
      setDeleteTarget(null);
      notify(`Deleted "${name}"`);
    }
  };

  const handleExportCsv = () => {
    const header = [
      "SKU",
      "Name",
      "Brand",
      "Category",
      "Status",
      "Price_INR",
      "MRP_INR",
      "Cost_INR",
      "Stock",
      "Featured",
    ].join(",");
    const rows = products.map((p) =>
      [
        p.sku ?? p.id,
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.brand.replace(/"/g, '""')}"`,
        p.category,
        p.status ?? "active",
        p.price,
        p.originalPrice,
        p.costPrice ?? Math.round(p.price * 0.58),
        p.stockCount,
        Boolean(p.featured),
      ].join(",")
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shopsense-products.csv";
    a.click();
    URL.revokeObjectURL(url);
    notify("Exported catalog to shopsense-products.csv");
  };

  const handleBulkImport = async () => {
    const lines = importCsv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return;

    setImporting(true);
    let createdCount = 0;

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].split(",").map((c) => c.trim().replace(/^"|"$/g, ""));
      if (cols.length < 4) continue;
      const [name, brand, categoryRaw, priceRaw, mrpRaw, stockRaw, desc] = cols;
      const category = CATEGORIES.some((c) => c.slug === categoryRaw)
        ? (categoryRaw as CategorySlug)
        : "accessories";

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          brand: brand || "ShopSense Select",
          category,
          price: Number(priceRaw) || 1999,
          originalPrice: Number(mrpRaw) || undefined,
          stockCount: Number(stockRaw) || 10,
          shortDescription: desc || `${name} curated for ShopSense AI.`,
        }),
      });
      if (res.ok) {
        const { product } = (await res.json()) as { product: Product };
        setProducts((prev) => [product, ...prev]);
        createdCount += 1;
      }
    }

    setImporting(false);
    setImportOpen(false);
    notify(`Imported ${createdCount} product(s) from CSV`);
  };

  const updateFulfillment = async (
    orderNumber: string,
    fulfillmentStatus: FulfillmentStatus
  ) => {
    const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fulfillmentStatus }),
    });
    if (res.ok) {
      const { order } = (await res.json()) as { order: OrderRecord };
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === orderNumber ? order : o))
      );
      if (selectedOrder?.orderNumber === orderNumber) {
        setSelectedOrder(order);
      }
      notify(`Order ${orderNumber} marked ${fulfillmentStatus}`);
    }
  };

  const runApiTest = async (endpoint: string, method: "GET" | "POST", body?: object) => {
    setApiLoading(true);
    try {
      const res = await fetch(endpoint, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const json = await res.json();
      setApiOutput(
        `// ${method} ${endpoint} -> HTTP ${res.status}\n` +
          JSON.stringify(json, null, 2)
      );
    } catch (err) {
      setApiOutput(err instanceof Error ? err.message : "Request failed");
    } finally {
      setApiLoading(false);
    }
  };

  const navItems: {
    id: AdminSection;
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
  }[] = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: "products",
      label: "Products",
      icon: <Package className="h-4 w-4" />,
      badge: stats.total,
    },
    {
      id: "inventory",
      label: "Inventory",
      icon: <Layers className="h-4 w-4" />,
      badge: stats.lowOrOut > 0 ? `${stats.lowOrOut} low` : undefined,
    },
    { id: "collections", label: "Collections", icon: <FolderKanban className="h-4 w-4" /> },
    {
      id: "orders",
      label: "Orders",
      icon: <ShoppingCart className="h-4 w-4" />,
      badge: stats.orderCount,
    },
    {
      id: "customers",
      label: "Customers",
      icon: <Users className="h-4 w-4" />,
      badge: customers.length,
    },
    {
      id: "content",
      label: "Page Content",
      icon: <FileText className="h-4 w-4" />,
    },
    { id: "api", label: "API Console", icon: <BarChart3 className="h-4 w-4" /> },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0F172A] text-slate-200 p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-1">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2563EB] text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display text-sm font-bold text-white">ShopSense Admin</p>
              <p className="text-[11px] text-slate-400">Commerce Operations</p>
            </div>
          </div>
        </div>

        <nav className="space-y-1" aria-label="Admin sidebar navigation">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === "content") {
                    setCmsDraft(storefront);
                  }
                  setSection(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#1E293B] text-white shadow-xs ring-1 ring-white/10"
                    : "text-slate-400 hover:bg-[#1E293B]/60 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums ${
                      active
                        ? "bg-[#2563EB] text-white"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-slate-800 pt-4">
        <div className="rounded-xl bg-slate-900/90 p-3 text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-400">
            <Activity className="h-3.5 w-3.5" />
            {health?.status === "ok" ? "Backend Online" : "Store Connected"}
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            DB: {health?.integrations.database ?? "file-store"} • AI:{" "}
            {health?.integrations.ai ?? "local-intent"}
          </p>
        </div>
        <Link
          href="/"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <span>View Live Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <Link
          href="/shop"
          className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <span>Open Catalog (/shop)</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-800 lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <Drawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        side="left"
        widthClass="max-w-xs"
        title="ShopSense Admin"
      >
        <div className="-mx-5 -my-4 h-full">{SidebarContent}</div>
      </Drawer>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Admin Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] text-[#0F172A] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-base font-bold text-[#0F172A] sm:text-lg capitalize">
                {section === "api"
                  ? "Backend API Console"
                  : section === "content"
                  ? "Page-Wise Storefront Content"
                  : section}
              </h1>
              <p className="hidden text-xs text-[#64748B] sm:block">
                Shopify-style catalog, inventory, pricing &amp; order operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleExportCsv}>
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setImportOpen(true)}
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Import</span>
            </Button>
            <Button variant="primary" size="sm" onClick={openCreateModal}>
              <Plus className="h-3.5 w-3.5" />
              Add Product
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6">
          {toast && (
            <div className="flex items-center gap-2 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-2.5 text-xs font-semibold text-[#16A34A]">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {toast}
            </div>
          )}

          {/* OVERVIEW SECTION */}
          {section === "overview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
                    <span>Gross Revenue</span>
                    <IndianRupee className="h-4 w-4 text-[#16A34A]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
                    {formatINR(stats.totalRevenue)}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Avg order: {formatINR(stats.avgOrderValue)}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
                    <span>Active Catalog</span>
                    <Package className="h-4 w-4 text-[#2563EB]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
                    {stats.activeCount} / {stats.total}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {stats.draftCount} draft(s) hidden from store
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
                    <span>Inventory Value</span>
                    <Layers className="h-4 w-4 text-[#172554]" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
                    {formatINR(stats.inventoryValue)}
                  </p>
                  <p className="mt-1 text-xs text-[#64748B]">
                    {stats.totalUnits} total units on hand
                  </p>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
                  <div className="flex items-center justify-between text-xs font-medium text-[#64748B]">
                    <span>Stock Alerts</span>
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                  </div>
                  <p className="mt-2 text-2xl font-bold text-[#0F172A] tabular-nums">
                    {stats.lowOrOut}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSection("inventory")}
                    className="mt-1 text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    Restock inventory →
                  </button>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-white p-6">
                  <h2 className="font-display text-base font-bold text-[#0F172A]">
                    Catalog Stock by Collection
                  </h2>
                  <div className="mt-4 space-y-3">
                    {CATEGORIES.map((cat) => {
                      const items = products.filter((p) => p.category === cat.slug);
                      const units = items.reduce((s, p) => s + p.stockCount, 0);
                      const pct = Math.min(100, Math.round((units / Math.max(1, stats.totalUnits)) * 100) * 2);
                      return (
                        <div key={cat.slug} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#0F172A]">
                              {cat.name} ({items.length} SKUs)
                            </span>
                            <span className="text-[#64748B] tabular-nums">{units} units</span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                            <div
                              className="h-full rounded-full bg-[#2563EB]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold text-[#0F172A]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection("orders")}
                      className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                    >
                      All orders →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {orders.slice(0, 4).map((o) => (
                      <div
                        key={o.orderNumber}
                        className="flex items-center justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3"
                      >
                        <div>
                          <p className="font-mono text-xs font-bold text-[#172554]">
                            {o.orderNumber}
                          </p>
                          <p className="text-xs text-[#64748B]">
                            {o.customer.fullName} • {o.fulfillmentStatus ?? "unfulfilled"}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                          {formatINR(o.totalAmount)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS SECTION (SHOPIFY-STYLE DATA HANDLING) */}
          {section === "products" && (
            <div className="space-y-4">
              {/* Status Tabs + Search + Category Filter */}
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: "all", label: `All (${products.length})` },
                        {
                          id: "active",
                          label: `Active (${products.filter((p) => (p.status ?? "active") === "active").length})`,
                        },
                        {
                          id: "draft",
                          label: `Draft (${products.filter((p) => p.status === "draft").length})`,
                        },
                        {
                          id: "archived",
                          label: `Archived (${products.filter((p) => p.status === "archived").length})`,
                        },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setStatusTab(t.id);
                          setSelectedSlugs([]);
                        }}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          statusTab === t.id
                            ? "bg-[#172554] text-white"
                            : "bg-[#F8FAFC] text-[#64748B] hover:text-[#0F172A]"
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-64">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Filter title, SKU, vendor..."
                        className="h-9 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] pl-8 pr-3 text-xs text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
                      />
                    </div>
                    <select
                      aria-label="Filter collection"
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="h-9 rounded-xl border border-[#E2E8F0] bg-white px-3 text-xs font-medium text-[#0F172A]"
                    >
                      <option value="all">All Collections</option>
                      {CATEGORIES.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Shopify Bulk Action Bar */}
                {selectedSlugs.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-2.5">
                    <span className="text-xs font-semibold text-[#172554]">
                      {selectedSlugs.length} selected
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => runBulkAction("set_active")}>
                        Set Active
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => runBulkAction("set_draft")}>
                        Set Draft
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => runBulkAction("feature")}>
                        Feature
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => runBulkAction("delete")}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                      >
                        Delete Selected
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Products Data Table */}
              <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
                <table className="w-full min-w-[860px] text-left text-sm">
                  <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    <tr>
                      <th className="w-10 px-4 py-3.5">
                        <input
                          type="checkbox"
                          aria-label="Select all visible products"
                          checked={
                            filteredProducts.length > 0 &&
                            selectedSlugs.length === filteredProducts.length
                          }
                          onChange={toggleSelectAll}
                          className="h-4 w-4 accent-[#2563EB]"
                        />
                      </th>
                      <th className="px-3 py-3.5">Product</th>
                      <th className="px-3 py-3.5">Status</th>
                      <th className="px-3 py-3.5">Inventory</th>
                      <th className="px-3 py-3.5">Price &amp; Margin</th>
                      <th className="px-3 py-3.5">Collection</th>
                      <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F5F9]">
                    {filteredProducts.map((p) => {
                      const pStatus = p.status ?? "active";
                      const cost = p.costPrice ?? Math.round(p.price * 0.58);
                      const marginPct = Math.round(((p.price - cost) / p.price) * 100);
                      const discount = getDiscountPercent(p.price, p.originalPrice);

                      return (
                        <tr key={p.id} className="hover:bg-[#F8FAFC]/80">
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              aria-label={`Select ${p.name}`}
                              checked={selectedSlugs.includes(p.slug)}
                              onChange={() => toggleSelectOne(p.slug)}
                              className="h-4 w-4 accent-[#2563EB]"
                            />
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="h-11 w-11 shrink-0 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] object-cover"
                              />
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => openEditModal(p)}
                                  className="text-left text-sm font-semibold text-[#0F172A] hover:text-[#2563EB] line-clamp-1 cursor-pointer"
                                >
                                  {p.name}
                                </button>
                                <p className="text-xs text-[#64748B]">
                                  {p.brand} • SKU:{" "}
                                  <span className="font-mono">
                                    {p.sku ?? `SS-${p.category.slice(0, 3).toUpperCase()}`}
                                  </span>
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-3 py-3">
                            <select
                              aria-label={`Status for ${p.name}`}
                              value={pStatus}
                              onChange={(e) =>
                                quickPatchProduct(
                                  p,
                                  { status: e.target.value as ProductStatus },
                                  `${p.name} set to ${e.target.value}`
                                )
                              }
                              className={`rounded-full border px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                                pStatus === "active"
                                  ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A]"
                                  : pStatus === "draft"
                                  ? "border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]"
                                  : "border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B]"
                              }`}
                            >
                              <option value="active">Active</option>
                              <option value="draft">Draft</option>
                              <option value="archived">Archived</option>
                            </select>
                          </td>
                          <td className="px-3 py-3">
                            <p
                              className={`text-xs font-semibold tabular-nums ${
                                p.stockCount === 0
                                  ? "text-red-600"
                                  : p.stockCount <= 5
                                  ? "text-amber-600"
                                  : "text-[#0F172A]"
                              }`}
                            >
                              {p.stockCount} in stock
                            </p>
                            <p className="text-[11px] text-[#64748B]">
                              {p.featured ? "Featured" : "Standard"}
                              {p.recommended ? " • AI Pick" : ""}
                            </p>
                          </td>
                          <td className="px-3 py-3 tabular-nums">
                            <p className="font-bold text-[#0F172A]">
                              {formatINR(p.price)}{" "}
                              {discount > 0 && (
                                <span className="text-[11px] font-medium text-[#16A34A]">
                                  (-{discount}%)
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-[#64748B]">
                              Cost {formatINR(cost)} • {marginPct}% margin
                            </p>
                          </td>
                          <td className="px-3 py-3">
                            <Badge variant="neutral">{p.categoryLabel}</Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openEditModal(p)}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                                Edit
                              </Button>
                              <Link
                                href={`/products/${p.slug}`}
                                target="_blank"
                                aria-label={`View ${p.name} on storefront`}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#2563EB]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Link>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(p)}
                                aria-label={`Delete ${p.name}`}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#64748B] hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* INVENTORY MATRIX SECTION */}
          {section === "inventory" && (
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3.5">SKU &amp; Product</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Stock Value</th>
                    <th className="px-4 py-3.5">Adjust Quantity</th>
                    <th className="px-5 py-3.5 text-right">Quick Restock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {products.map((p) => {
                    const draft = stockDrafts[p.slug] ?? String(p.stockCount);
                    return (
                      <tr key={p.id} className="hover:bg-[#F8FAFC]">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-[#0F172A]">{p.name}</p>
                          <p className="font-mono text-xs text-[#64748B]">
                            {p.sku ?? p.id}
                          </p>
                        </td>
                        <td className="px-4 py-3.5">
                          {p.stockStatus === "in_stock" && (
                            <Badge variant="success">In Stock</Badge>
                          )}
                          {p.stockStatus === "low_stock" && (
                            <Badge variant="warning">Low Stock</Badge>
                          )}
                          {p.stockStatus === "out_of_stock" && (
                            <Badge variant="danger">Out of Stock</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-[#0F172A] tabular-nums">
                          {formatINR(p.price * p.stockCount)}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              aria-label={`Inventory count for ${p.name}`}
                              value={draft}
                              onChange={(e) =>
                                setStockDrafts((prev) => ({
                                  ...prev,
                                  [p.slug]: e.target.value,
                                }))
                              }
                              className="h-9 w-20 rounded-lg border border-[#E2E8F0] px-2.5 text-sm font-semibold tabular-nums"
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={Number(draft) === p.stockCount}
                              onClick={() =>
                                quickPatchProduct(
                                  p,
                                  { stockCount: Number(draft) || 0 },
                                  `Inventory saved for "${p.name}"`
                                )
                              }
                            >
                              Save
                            </Button>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="inline-flex gap-1.5">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                quickPatchProduct(
                                  p,
                                  { stockCount: p.stockCount + 5 },
                                  `+5 units added to "${p.name}"`
                                )
                              }
                            >
                              +5
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() =>
                                quickPatchProduct(
                                  p,
                                  { stockCount: p.stockCount + 15 },
                                  `+15 units added to "${p.name}"`
                                )
                              }
                            >
                              +15
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* COLLECTIONS SECTION */}
          {section === "collections" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((cat) => {
                const items = products.filter((p) => p.category === cat.slug);
                const active = items.filter((p) => (p.status ?? "active") === "active").length;
                const value = items.reduce((s, p) => s + p.price * p.stockCount, 0);
                return (
                  <div
                    key={cat.slug}
                    className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 space-y-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-16 w-16 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] object-cover"
                      />
                      <div>
                        <h3 className="font-display text-base font-bold text-[#0F172A]">
                          {cat.name}
                        </h3>
                        <p className="text-xs text-[#64748B]">{cat.description}</p>
                        <p className="mt-1.5 text-xs font-semibold text-[#2563EB]">
                          {active} active / {items.length} total SKUs
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-3">
                      <span className="text-xs text-[#64748B] tabular-nums">
                        Stock Value: <strong className="text-[#0F172A]">{formatINR(value)}</strong>
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setCategoryFilter(cat.slug);
                          setSection("products");
                        }}
                      >
                        Manage →
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ORDERS SECTION */}
          {section === "orders" && (
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3.5">Order</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Payment</th>
                    <th className="px-4 py-3.5">Fulfillment</th>
                    <th className="px-4 py-3.5">Total (INR)</th>
                    <th className="px-5 py-3.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {orders.map((order) => (
                    <tr key={order.orderNumber} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-xs font-bold text-[#172554]">
                          {order.orderNumber}
                        </p>
                        <p className="text-[11px] text-[#64748B]">{order.createdAt}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-[#0F172A]">{order.customer.fullName}</p>
                        <p className="text-xs text-[#64748B]">
                          {order.address.city}, {order.address.state}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="success">{order.paymentStatus}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          aria-label={`Fulfillment for ${order.orderNumber}`}
                          value={order.fulfillmentStatus ?? "unfulfilled"}
                          onChange={(e) =>
                            updateFulfillment(
                              order.orderNumber,
                              e.target.value as FulfillmentStatus
                            )
                          }
                          className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-semibold text-[#0F172A]"
                        >
                          <option value="unfulfilled">Unfulfilled</option>
                          <option value="packed">Packed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#0F172A] tabular-nums">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedOrder(order)}
                        >
                          Inspect
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* CUSTOMERS SECTION */}
          {section === "customers" && (
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0] bg-white">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Location</th>
                    <th className="px-4 py-3.5">Orders</th>
                    <th className="px-4 py-3.5">Total Spent</th>
                    <th className="px-5 py-3.5">Latest Order</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {customers.map((c) => (
                    <tr key={c.email} className="hover:bg-[#F8FAFC]">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0F172A]">{c.name}</p>
                        <p className="text-xs text-[#64748B]">{c.email}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#475569]">{c.city}</td>
                      <td className="px-4 py-3.5 text-xs font-semibold tabular-nums">
                        {c.ordersCount}
                      </td>
                      <td className="px-4 py-3.5 font-bold text-[#0F172A] tabular-nums">
                        {formatINR(c.totalSpent)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-[#2563EB]">
                        {c.lastOrder}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PAGE-WISE STOREFRONT CONTENT SECTION (FORM-BASED, NOT INLINE) */}
          {section === "content" && (
            <div className="space-y-6">
              {!isAdminAuthed ? (
                <div className="max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                      <Lock className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display text-base font-bold text-[#0F172A]">
                        Unlock Page Content Editor
                      </h2>
                      <p className="text-xs text-[#64748B]">
                        Authenticate to save homepage &amp; footer copy changes.
                      </p>
                    </div>
                  </div>
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setCmsAuthError(null);
                      const res = await unlockAdmin(cmsPasscode);
                      if (!res.ok) {
                        setCmsAuthError(res.error ?? "Invalid passcode");
                      } else {
                        setCmsPasscode("");
                        setCmsDraft(storefront);
                      }
                    }}
                    className="space-y-3"
                  >
                    <Input
                      label="Admin Passcode"
                      type="password"
                      value={cmsPasscode}
                      onChange={(e) => setCmsPasscode(e.target.value)}
                      error={cmsAuthError ?? undefined}
                      hint="Local dev passcode: SHOPSENSE-ADMIN-2026"
                    />
                    <Button type="submit" variant="primary" fullWidth>
                      <Unlock className="h-4 w-4" />
                      Unlock Page Content
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4">
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        Homepage &amp; Global Storefront Sections
                      </p>
                      <p className="text-xs text-[#64748B]">
                        Structured page-wise editor synced with live frontend inline edits.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={async () => {
                          const ok = await updateStorefront({ reset: true });
                          if (ok) {
                            const res = await fetch("/api/storefront");
                            if (res.ok) {
                              const data = (await res.json()) as {
                                storefront: StorefrontContent;
                              };
                              setCmsDraft(data.storefront);
                            }
                            notify("Restored default storefront content");
                          }
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reset Defaults
                      </Button>
                      <Button variant="outline" size="sm" onClick={lockAdmin}>
                        <Lock className="h-3.5 w-3.5" />
                        Lock Session
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        loading={cmsSaving}
                        onClick={async () => {
                          setCmsSaving(true);
                          const ok = await updateStorefront(cmsDraft);
                          setCmsSaving(false);
                          if (ok) notify("Saved all page content changes to live storefront");
                        }}
                      >
                        Save All Changes
                      </Button>
                    </div>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    {/* Hero Section Card */}
                    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                      <h3 className="font-display text-base font-bold text-[#0F172A]">
                        1. Homepage Hero Banner
                      </h3>
                      <Input
                        label="Hero Badge"
                        value={cmsDraft.heroBadge}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, heroBadge: e.target.value })
                        }
                      />
                      <Input
                        label="Hero Headline"
                        value={cmsDraft.heroTitle}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, heroTitle: e.target.value })
                        }
                      />
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#0F172A]">
                          Hero Supporting Paragraph
                        </label>
                        <textarea
                          rows={3}
                          value={cmsDraft.heroSubtitle}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, heroSubtitle: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="Primary CTA Label"
                          value={cmsDraft.heroPrimaryCta}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, heroPrimaryCta: e.target.value })
                          }
                        />
                        <Input
                          label="Secondary CTA Label"
                          value={cmsDraft.heroSecondaryCta}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, heroSecondaryCta: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    {/* AI Search & Section Headings */}
                    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                      <h3 className="font-display text-base font-bold text-[#0F172A]">
                        2. AI Search &amp; Catalog Headings
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="AI Search Eyebrow"
                          value={cmsDraft.aiSearchEyebrow}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, aiSearchEyebrow: e.target.value })
                          }
                        />
                        <Input
                          label="AI Search Placeholder"
                          value={cmsDraft.aiSearchPlaceholder}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              aiSearchPlaceholder: e.target.value,
                            })
                          }
                        />
                      </div>
                      <Input
                        label="AI Search Heading"
                        value={cmsDraft.aiSearchTitle}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, aiSearchTitle: e.target.value })
                        }
                      />
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="Category Section Title"
                          value={cmsDraft.categoryTitle}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, categoryTitle: e.target.value })
                          }
                        />
                        <Input
                          label="Featured Section Title"
                          value={cmsDraft.featuredTitle}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, featuredTitle: e.target.value })
                          }
                        />
                      </div>
                      <Input
                        label="Recommended Section Title"
                        value={cmsDraft.recommendedTitle}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, recommendedTitle: e.target.value })
                        }
                      />
                    </div>

                    {/* Promotional Banner */}
                    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                      <h3 className="font-display text-base font-bold text-[#0F172A]">
                        3. Promotional Banner
                      </h3>
                      <Input
                        label="Promo Tag"
                        value={cmsDraft.promoTag}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, promoTag: e.target.value })
                        }
                      />
                      <Input
                        label="Promo Headline"
                        value={cmsDraft.promoTitle}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, promoTitle: e.target.value })
                        }
                      />
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#0F172A]">
                          Promo Paragraph
                        </label>
                        <textarea
                          rows={3}
                          value={cmsDraft.promoSubtitle}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, promoSubtitle: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="Promo Primary CTA"
                          value={cmsDraft.promoCta}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, promoCta: e.target.value })
                          }
                        />
                        <Input
                          label="Promo Secondary CTA"
                          value={cmsDraft.promoSecondaryCta}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              promoSecondaryCta: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>

                    {/* Reviews & Global Header/Footer */}
                    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                      <h3 className="font-display text-base font-bold text-[#0F172A]">
                        4. Header, Reviews &amp; Footer
                      </h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="Brand Name"
                          value={cmsDraft.brandName}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, brandName: e.target.value })
                          }
                        />
                        <Input
                          label="Header Search Placeholder"
                          value={cmsDraft.headerSearchPlaceholder}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              headerSearchPlaceholder: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Input
                          label="Reviews Heading"
                          value={cmsDraft.reviewsTitle}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, reviewsTitle: e.target.value })
                          }
                        />
                        <Input
                          label="Newsletter Title"
                          value={cmsDraft.footerNewsletterTitle}
                          onChange={(e) =>
                            setCmsDraft({
                              ...cmsDraft,
                              footerNewsletterTitle: e.target.value,
                            })
                          }
                        />
                      </div>
                      <Input
                        label="Footer Copyright"
                        value={cmsDraft.footerCopyright}
                        onChange={(e) =>
                          setCmsDraft({ ...cmsDraft, footerCopyright: e.target.value })
                        }
                      />
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#0F172A]">
                          Footer Company Tagline
                        </label>
                        <textarea
                          rows={2}
                          value={cmsDraft.footerTagline}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, footerTagline: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* 5. About Page */}
                    <div className="lg:col-span-2 rounded-2xl border border-[#E2E8F0] bg-white p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-bold text-[#0F172A]">
                          5. About Page (/about)
                        </h3>
                        <Link
                          href="/about"
                          target="_blank"
                          className="text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          Preview /about ↗
                        </Link>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Input
                          label="About Badge"
                          value={cmsDraft.aboutBadge}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, aboutBadge: e.target.value })
                          }
                        />
                        <Input
                          label="About Headline"
                          value={cmsDraft.aboutTitle}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, aboutTitle: e.target.value })
                          }
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-medium text-[#0F172A]">
                          About Hero Subtitle
                        </label>
                        <textarea
                          rows={2}
                          value={cmsDraft.aboutSubtitle}
                          onChange={(e) =>
                            setCmsDraft({ ...cmsDraft, aboutSubtitle: e.target.value })
                          }
                          className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                        />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-3">
                          <Input
                            label="Story Card Title"
                            value={cmsDraft.aboutStoryTitle}
                            onChange={(e) =>
                              setCmsDraft({
                                ...cmsDraft,
                                aboutStoryTitle: e.target.value,
                              })
                            }
                          />
                          <textarea
                            rows={3}
                            value={cmsDraft.aboutStoryBody}
                            onChange={(e) =>
                              setCmsDraft({
                                ...cmsDraft,
                                aboutStoryBody: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                        <div className="space-y-3">
                          <Input
                            label="Mission Card Title"
                            value={cmsDraft.aboutMissionTitle}
                            onChange={(e) =>
                              setCmsDraft({
                                ...cmsDraft,
                                aboutMissionTitle: e.target.value,
                              })
                            }
                          />
                          <textarea
                            rows={3}
                            value={cmsDraft.aboutMissionBody}
                            onChange={(e) =>
                              setCmsDraft({
                                ...cmsDraft,
                                aboutMissionBody: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-[#E2E8F0] bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* API CONSOLE SECTION */}
          {section === "api" && (
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-3">
                {[
                  {
                    label: "GET /api/health",
                    desc: "Server status & active DB/AI/Razorpay integrations",
                    run: () => runApiTest("/api/health", "GET"),
                  },
                  {
                    label: "GET /api/products?includeDrafts=true",
                    desc: "Full admin catalog payload including draft & archived items",
                    run: () =>
                      runApiTest("/api/products?includeDrafts=true&limit=50", "GET"),
                  },
                  {
                    label: "POST /api/ai/assistant",
                    desc: "Server-side AI budget & category recommendation engine",
                    run: () =>
                      runApiTest("/api/ai/assistant", "POST", {
                        prompt: "I need a laptop backpack for office use under ₹3,000.",
                      }),
                  },
                  {
                    label: "GET /api/orders",
                    desc: "All verified orders & revenue metrics",
                    run: () => runApiTest("/api/orders", "GET"),
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-semibold text-[#172554]">
                        {item.label}
                      </p>
                      <p className="mt-1 text-xs text-[#64748B]">{item.desc}</p>
                    </div>
                    <Button
                      variant="accent"
                      size="sm"
                      loading={apiLoading}
                      onClick={item.run}
                    >
                      <Play className="h-3.5 w-3.5" />
                      Run
                    </Button>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-[#0F172A] p-5 text-slate-100">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Live JSON Response
                </p>
                <pre className="mt-3 max-h-[420px] overflow-auto text-xs leading-relaxed text-emerald-300 ss-scroll">
                  {apiOutput ||
                    "// Click any endpoint on the left to inspect its live JSON output."}
                </pre>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Shopify-Style Full Product Editor Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        maxWidth="max-w-3xl"
        title={editingSlug ? "Edit Product" : "Add Product"}
        subtitle="Full SKU, pricing margin, inventory, variants & AI merchandising"
      >
        <form onSubmit={handleSaveProduct} className="max-h-[75vh] overflow-y-auto pr-1 space-y-5 ss-scroll">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Title"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Horizon Ultra-Light Travel Sling"
              />
            </div>

            <Select
              label="Product Status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as ProductStatus })
              }
            >
              <option value="active">Active (Live in Store)</option>
              <option value="draft">Draft (Hidden)</option>
              <option value="archived">Archived</option>
            </Select>

            <Input
              label="Vendor / Brand"
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
              placeholder="e.g., Kanso Carry"
            />

            <Input
              label="SKU"
              value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })}
              placeholder="Auto-generated if blank"
            />

            <Select
              label="Collection / Category"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as CategorySlug })
              }
            >
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>

          {/* Shopify Pricing & Margin Box */}
          <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0F172A]">
              Pricing &amp; Unit Economics (INR ₹)
            </p>
            <div className="grid gap-4 sm:grid-cols-4">
              <Input
                label="Selling Price (₹)"
                type="number"
                min={1}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              <Input
                label="Compare-at MRP (₹)"
                type="number"
                min={1}
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
              />
              <Input
                label="Cost per Item (₹)"
                type="number"
                min={0}
                value={form.costPrice}
                onChange={(e) => setForm({ ...form, costPrice: e.target.value })}
              />
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-3">
                <p className="text-[11px] font-medium text-[#64748B]">Profit / Margin</p>
                <p className="mt-1 text-sm font-bold text-[#16A34A] tabular-nums">
                  {formatINR(formEconomics.profit)} ({formEconomics.margin}%)
                </p>
              </div>
            </div>
          </div>

          {/* Inventory, Media & Variants */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Available Inventory"
              type="number"
              min={0}
              value={form.stockCount}
              onChange={(e) => setForm({ ...form, stockCount: e.target.value })}
            />
            <Select
              label="Studio Image"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            >
              {STUDIO_IMAGES.map((img) => (
                <option key={img.value} value={img.value}>
                  {img.label}
                </option>
              ))}
            </Select>
            <Input
              label="Sizes (comma-separated)"
              value={form.sizes}
              onChange={(e) => setForm({ ...form, sizes: e.target.value })}
              placeholder="e.g., S, M, L, XL"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Short Description"
              value={form.shortDescription}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
              placeholder="Concise summary for product cards"
            />
            <Input
              label="Tags (comma-separated)"
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="waterproof, office, laptop, under 3000"
            />
          </div>

          <Input
            label="AI Recommendation Reason"
            value={form.aiReason}
            onChange={(e) => setForm({ ...form, aiReason: e.target.value })}
            placeholder="Shown in 'Recommended for You' and AI Assistant cards"
          />

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 accent-[#172554]"
              />
              Featured on Homepage
            </label>
            <label className="flex items-center gap-2 text-sm text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={form.recommended}
                onChange={(e) => setForm({ ...form, recommended: e.target.checked })}
                className="h-4 w-4 accent-[#2563EB]"
              />
              AI Recommended Pick
            </label>
          </div>

          {formError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 border-t border-[#E2E8F0] pt-4">
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              {editingSlug ? "Save Product" : "Create Product"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Bulk CSV Import Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        maxWidth="max-w-xl"
        title="Import Products via CSV"
        subtitle="Paste CSV rows (Name,Brand,Category,Price,MRP,Stock,Description)"
      >
        <div className="space-y-4">
          <textarea
            rows={6}
            value={importCsv}
            onChange={(e) => setImportCsv(e.target.value)}
            className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" loading={importing} onClick={handleBulkImport}>
              Import Rows
            </Button>
          </div>
        </div>
      </Modal>

      {/* Order Inspect Modal */}
      <Modal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        maxWidth="max-w-lg"
        title={`Order ${selectedOrder?.orderNumber ?? ""}`}
        subtitle={`${selectedOrder?.customer.fullName ?? ""} • ${selectedOrder?.createdAt ?? ""}`}
      >
        {selectedOrder && (
          <div className="space-y-4 text-sm">
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs space-y-1">
              <p className="font-semibold text-[#0F172A]">Shipping Address</p>
              <p className="text-[#475569]">
                {selectedOrder.address.street}, {selectedOrder.address.city},{" "}
                {selectedOrder.address.state} – {selectedOrder.address.pincode}
              </p>
            </div>
            <div className="divide-y divide-[#F1F5F9] rounded-xl border border-[#E2E8F0]">
              {selectedOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between p-3 text-xs">
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-[#0F172A]">
              <span>Total (incl. 18% GST)</span>
              <span className="tabular-nums">{formatINR(selectedOrder.totalAmount)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product"
        subtitle="This permanently removes the SKU from the catalog."
      >
        <p className="text-sm text-[#475569]">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[#0F172A]">{deleteTarget?.name}</span>?
        </p>
        <div className="mt-5 flex justify-end gap-2.5">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleDeleteProduct}
            className="bg-red-600 border-red-600 hover:bg-red-700"
          >
            Delete Product
          </Button>
        </div>
      </Modal>
    </div>
  );
}
