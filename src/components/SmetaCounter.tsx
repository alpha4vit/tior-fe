"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { pluralizeRu } from "@/utils/pluralize";

const STORAGE_KEY = "tior-smeta";

export function SmetaCounter() {
  const [count, setCount] = useState(0);

  const add = () => {
    setCount((c) => {
      const next = c + 1;
      window.localStorage.setItem(STORAGE_KEY, String(next));
      return next;
    });
  };

  return (
    <button
      type="button"
      onClick={add}
      aria-label={`Смета, ${count} ${pluralizeRu(count, ["позиция", "позиции", "позиций"])}`}
      className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-transparent px-3.5 py-2 text-[13px] font-medium text-text-primary transition-spec hover:bg-white"
    >
      Смета
      <span
        aria-live="polite"
        className="font-mono text-[13px] tabular-nums text-accent"
      >
        {String(count).padStart(2, "0")}
      </span>
      <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}
