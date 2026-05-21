"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SearchEngine } from "@/types";

interface EngineSelectorProps {
  engines: SearchEngine[];
  selected: SearchEngine | null;
  onSelect: (engine: SearchEngine) => void;
}

export function EngineSelector({
  engines,
  selected,
  onSelect,
}: EngineSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!selected) return null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-2 h-9 px-3 rounded-lg transition-all duration-150",
          "bg-[var(--color-bg-elevated)] hover:bg-[var(--color-border-strong)]",
          "text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
          "border border-transparent hover:border-[var(--color-border-strong)]",
          "focus:outline-none focus:ring-1 focus:ring-[var(--color-accent)]"
        )}
        style={
          selected.color
            ? ({
                "--engine-color": selected.color,
              } as React.CSSProperties)
            : undefined
        }
      >
        <span
          className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold text-white shrink-0"
          style={{ backgroundColor: selected.color || "#6366f1" }}
        >
          {selected.icon || selected.name[0]}
        </span>
        <span className="hidden sm:inline text-xs">{selected.name}</span>
        <ChevronDown
          className={cn(
            "w-3 h-3 transition-transform duration-150",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div
          className={cn(
            "absolute right-0 top-full mt-2 z-50 min-w-[180px] rounded-lg",
            "border border-[var(--color-border-strong)]",
            "bg-[var(--color-bg-elevated)] shadow-xl backdrop-blur-md",
            "animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-150"
          )}
        >
          {engines.map((engine) => (
            <button
              key={engine.id}
              onClick={() => {
                onSelect(engine);
                setOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 text-sm transition-colors",
                "hover:bg-[var(--color-bg-surface)] cursor-pointer",
                "first:rounded-t-lg last:rounded-b-lg",
                engine.id === selected.id
                  ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-secondary)]"
              )}
            >
              <span
                className="w-5 h-5 rounded flex items-center justify-center text-xs font-bold text-white shrink-0"
                style={{ backgroundColor: engine.color || "#6366f1" }}
              >
                {engine.icon || engine.name[0]}
              </span>
              <span>{engine.name}</span>
              {engine.id === selected.id && (
                <span className="ml-auto text-[var(--color-accent)]">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 15 15"
                    fill="none"
                  >
                    <path
                      d="M11.4669 3.72684C11.7558 3.91574 11.8369 4.30308 11.648 4.59198L7.39799 11.092C7.29783 11.2452 7.13556 11.3467 6.95402 11.3699C6.77247 11.3931 6.58989 11.3355 6.45446 11.2124L3.70446 8.71241C3.44905 8.48022 3.43023 8.08494 3.66242 7.82953C3.89461 7.57412 4.28989 7.55529 4.5453 7.78749L6.75292 9.79441L10.6018 3.90792C10.7907 3.61902 11.178 3.53795 11.4669 3.72684Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
