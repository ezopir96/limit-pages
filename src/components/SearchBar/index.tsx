"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Search } from "lucide-react";
import { cn, buildSearchUrl } from "@/lib/utils";
import { EngineSelector } from "@/components/EngineSelector";
import type { SearchEngine } from "@/types";

interface SearchBarProps {
  engines: SearchEngine[];
  selectedEngine: SearchEngine | null;
  onEngineChange: (engine: SearchEngine) => void;
}

export function SearchBar({
  engines,
  selectedEngine,
  onEngineChange,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!query.trim() || !selectedEngine) return;
      const url = buildSearchUrl(selectedEngine.url, query.trim());
      window.open(url, "_blank", "noopener,noreferrer");
    },
    [query, selectedEngine]
  );

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <form
      onSubmit={handleSearch}
      className={cn(
        "relative flex items-center w-full max-w-2xl mx-auto",
        "h-12 rounded-2xl",
        "bg-[var(--color-bg-surface)]",
        "border border-[var(--color-border)]",
        "transition-all duration-200",
        focused && "border-[var(--color-accent)] glow-accent"
      )}
    >
      <Search
        className={cn(
          "absolute left-4 w-5 h-5 transition-colors duration-150",
          focused
            ? "text-[var(--color-accent)]"
            : "text-[var(--color-text-muted)]"
        )}
      />

      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="输入关键词搜索... (⌘K)"
        className={cn(
          "flex-1 h-full pl-12 pr-4",
          "bg-transparent text-[var(--color-text-primary)]",
          "placeholder:text-[var(--color-text-muted)]",
          "focus:outline-none text-base"
        )}
        autoComplete="off"
        spellCheck={false}
      />

      <div className="pr-2">
        <EngineSelector
          engines={engines}
          selected={selectedEngine}
          onSelect={onEngineChange}
        />
      </div>
    </form>
  );
}
