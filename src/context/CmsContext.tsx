"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { StorefrontContent } from "@/types";

interface CmsContextValue {
  storefront: StorefrontContent;
  isAdminAuthed: boolean;
  editMode: boolean;
  setEditMode: (enabled: boolean) => void;
  unlockModalOpen: boolean;
  setUnlockModalOpen: (open: boolean) => void;
  openVisualEditor: () => void;
  unlockAdmin: (passcode: string) => Promise<{ ok: boolean; error?: string }>;
  lockAdmin: () => Promise<void>;
  updateStorefront: (
    patch: Partial<StorefrontContent> & { reset?: boolean }
  ) => Promise<boolean>;
}

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({
  initialStorefront,
  initialAuthenticated = false,
  children,
}: {
  initialStorefront: StorefrontContent;
  initialAuthenticated?: boolean;
  children: React.ReactNode;
}) {
  const [storefront, setStorefront] = useState<StorefrontContent>(initialStorefront);
  const [isAdminAuthed, setIsAdminAuthed] = useState(initialAuthenticated);
  const [editMode, setEditMode] = useState(false);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/storefront")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { storefront?: StorefrontContent } | null) => {
        if (!cancelled && data?.storefront) {
          setStorefront(data.storefront);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const openVisualEditor = useCallback(() => {
    if (isAdminAuthed) {
      setEditMode((prev) => !prev);
    } else {
      setUnlockModalOpen(true);
    }
  }, [isAdminAuthed]);

  const unlockAdmin = useCallback(async (passcode: string) => {
    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        return { ok: false, error: body.error || "Invalid passcode" };
      }
      setIsAdminAuthed(true);
      setEditMode(true);
      setUnlockModalOpen(false);
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error verifying passcode" };
    }
  }, []);

  const lockAdmin = useCallback(async () => {
    await fetch("/api/admin/session", { method: "DELETE" }).catch(() => {});
    setIsAdminAuthed(false);
    setEditMode(false);
  }, []);

  const updateStorefront = useCallback(
    async (patch: Partial<StorefrontContent> & { reset?: boolean }) => {
      const res = await fetch("/api/storefront", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (res.status === 401) {
        setIsAdminAuthed(false);
        setEditMode(false);
        setUnlockModalOpen(true);
        return false;
      }
      if (!res.ok) return false;
      const data = (await res.json()) as { storefront: StorefrontContent };
      setStorefront(data.storefront);
      return true;
    },
    []
  );

  const value = useMemo(
    () => ({
      storefront,
      isAdminAuthed,
      editMode,
      setEditMode,
      unlockModalOpen,
      setUnlockModalOpen,
      openVisualEditor,
      unlockAdmin,
      lockAdmin,
      updateStorefront,
    }),
    [
      storefront,
      isAdminAuthed,
      editMode,
      unlockModalOpen,
      openVisualEditor,
      unlockAdmin,
      lockAdmin,
      updateStorefront,
    ]
  );

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>;
}

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error("useCms must be used inside CmsProvider");
  }
  return ctx;
}
