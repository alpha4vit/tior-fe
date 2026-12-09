"use client";

import { useRouter } from "next/navigation";

export function RetryButton({ label = "Повторить попытку" }: { label?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.refresh()}
      className="flex w-full items-center justify-center rounded-lg bg-[#E07A22] px-5 py-2.5 text-[14px] font-semibold text-[#111113] transition-spec hover:bg-[#F08A32] sm:w-auto"
    >
      {label}
    </button>
  );
}
