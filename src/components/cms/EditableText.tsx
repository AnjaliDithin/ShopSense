"use client";

import React, { useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { useCms } from "@/context/CmsContext";

export function EditableText({
  value,
  onSave,
  multiline = false,
  className = "",
  as: Tag = "span",
  lightSurface = false,
}: {
  value: string;
  onSave: (nextValue: string) => Promise<boolean>;
  multiline?: boolean;
  className?: string;
  as?: "span" | "p" | "h1" | "h2" | "div";
  lightSurface?: boolean;
}) {
  const { isAdminAuthed, editMode } = useCms();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);

  const canEdit = isAdminAuthed && editMode;

  if (!canEdit) {
    return <Tag className={className}>{value}</Tag>;
  }

  if (editing) {
    return (
      <div
        className="inline-flex w-full max-w-2xl flex-col gap-2 rounded-xl border-2 border-[#2563EB] bg-white p-2.5 text-[#0F172A] shadow-lg"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {multiline ? (
          <textarea
            rows={3}
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setDraft(value);
                setEditing(false);
              }
            }}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-sm font-normal leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        ) : (
          <input
            type="text"
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={async (e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (!draft.trim()) return;
                setSaving(true);
                const ok = await onSave(draft.trim());
                setSaving(false);
                if (ok) setEditing(false);
              } else if (e.key === "Escape") {
                setDraft(value);
                setEditing(false);
              }
            }}
            className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-sm font-medium text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:outline-none"
          />
        )}
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setDraft(value);
              setEditing(false);
            }}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2.5 text-xs font-medium text-[#64748B] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-3 w-3" />
            Cancel
          </button>
          <button
            type="button"
            disabled={saving || !draft.trim()}
            onClick={async () => {
              setSaving(true);
              const ok = await onSave(draft.trim());
              setSaving(false);
              if (ok) setEditing(false);
            }}
            className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-50 cursor-pointer"
          >
            <Check className="h-3 w-3" />
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <Tag
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        setDraft(value);
        setEditing(true);
      }}
      title="Click to edit inline"
      className={`${className} group/edit relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-1 -mx-1 outline-1 outline-dashed ${
        lightSurface
          ? "outline-blue-300/80 hover:bg-white/10"
          : "outline-[#2563EB]/60 hover:bg-[#EFF6FF]/70"
      }`}
    >
      <span>{value}</span>
      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#2563EB] text-white opacity-85 shadow-xs transition-opacity group-hover/edit:opacity-100">
        <Pencil className="h-2.5 w-2.5" />
      </span>
    </Tag>
  );
}
