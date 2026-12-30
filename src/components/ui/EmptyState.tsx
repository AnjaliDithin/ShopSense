import React from "react";

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center bg-[#09090B] text-white">
        {icon}
      </div>
      <h3 className="mt-4 text-base font-semibold text-[#09090B]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-zinc-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
