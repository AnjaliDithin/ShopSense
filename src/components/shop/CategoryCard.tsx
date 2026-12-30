"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CategoryInfo } from "@/types";

export function CategoryCard({ category }: { category: CategoryInfo }) {
  return (
    <Link
      href={`/shop?category=${category.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-[#F8FAFC] p-3.5 text-[#09090B] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#09090B] hover:bg-white hover:shadow-lg hover:shadow-black/5"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-white">
        <img
          src={category.image}
          alt={category.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 px-0.5">
        <h3 className="text-sm font-semibold text-[#09090B]">
          {category.name}
        </h3>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#09090B] transition-colors group-hover:border-[#09090B] group-hover:bg-[#09090B] group-hover:text-white">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
