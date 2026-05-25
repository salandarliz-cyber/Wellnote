"use client";
import React from "react";
import { cn } from "@/lib/utils";

interface ScalePickerProps {
  value: number;
  onChange: (val: number) => void;
  lowLabel?: string;
  highLabel?: string;
}

export function ScalePicker({ value, onChange, lowLabel = "Not at all", highLabel = "Severely" }: ScalePickerProps) {
  return (
    <div className="w-full">
      <div className="flex gap-1.5">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              "flex-1 rounded-lg text-sm font-medium transition-all duration-150 select-none",
              "focus:outline-none focus:ring-2 focus:ring-[#7B9EA8] focus:ring-offset-1",
              value === n
                ? "bg-[#7B9EA8] text-white scale-105 shadow-sm"
                : "bg-[#F0F6F8] text-[#9AADB5] hover:bg-[#C8DDE3] hover:text-[#3D4A52]"
            )}
            style={{ minHeight: 44 }}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between mt-1.5 px-0.5">
        <span className="text-xs text-[#9AADB5]">{lowLabel}</span>
        <span className="text-xs text-[#9AADB5]">{highLabel}</span>
      </div>
    </div>
  );
}
