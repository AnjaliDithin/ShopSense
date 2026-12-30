"use client";

import React, { useState } from "react";
import { Lock, Pencil, ShieldCheck, Unlock } from "lucide-react";
import { useCms } from "@/context/CmsContext";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function InlineEditControls() {
  const {
    isAdminAuthed,
    editMode,
    setEditMode,
    unlockModalOpen,
    setUnlockModalOpen,
    unlockAdmin,
    lockAdmin,
  } = useCms();

  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await unlockAdmin(passcode);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error ?? "Invalid passcode");
    } else {
      setPasscode("");
    }
  };

  return (
    <>
      {/* Subtle floating bar only visible when admin session is authenticated */}
      {isAdminAuthed && (
        <div className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full border border-[#D4D4D8] bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F4F4F5] text-[#09090B]">
            <ShieldCheck className="h-3.5 w-3.5" />
          </span>
          <span className="hidden font-semibold text-[#0F172A] sm:inline">
            {editMode ? "Inline Edit Active" : "Admin Unlocked"}
          </span>
          <button
            type="button"
            onClick={() => setEditMode(!editMode)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-semibold transition-colors cursor-pointer ${
              editMode
                ? "bg-[#09090B] text-white"
                : "bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]"
            }`}
          >
            <Pencil className="h-3 w-3" />
            {editMode ? "Done Editing" : "Edit Page"}
          </button>
          <button
            type="button"
            onClick={lockAdmin}
            title="Lock admin session"
            aria-label="Lock admin session"
            className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] px-2.5 py-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <Lock className="h-3 w-3" />
            Lock
          </button>
        </div>
      )}

      {/* Secure Admin Passcode Modal */}
      <Modal
        open={unlockModalOpen}
        onClose={() => {
          setUnlockModalOpen(false);
          setError(null);
        }}
        title="Unlock Live Storefront Editing"
        subtitle="Protected by an HttpOnly signed session cookie."
      >
        <form onSubmit={handleUnlock} className="space-y-4">
          <Input
            label="Admin Passcode"
            type="password"
            autoFocus
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Enter admin passcode"
            error={error ?? undefined}
            hint="Enter your server-configured ADMIN_PASSCODE to unlock inline editing."
          />
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setUnlockModalOpen(false);
                setError(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting}>
              <Unlock className="h-4 w-4" />
              Unlock Edit Mode
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
