"use client";

import { useEffect, useState, useCallback } from "react";
import { SearchBar } from "@/components/SearchBar";
import { BookmarkPanel } from "@/components/BookmarkPanel";
import type { SearchEngine, Bookmark } from "@/types";

export default function HomePage() {
  const [engines, setEngines] = useState<SearchEngine[]>([]);
  const [selectedEngine, setSelectedEngine] = useState<SearchEngine | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);

  const fetchEngines = useCallback(async () => {
    try {
      const res = await fetch("/api/engines");
      if (res.ok) {
        const data = await res.json();
        setEngines(data);
        const def = data.find((e: SearchEngine) => e.isDefault);
        if (def) setSelectedEngine(def);
      }
    } catch (e) {
      console.error("Failed to fetch engines:", e);
    }
  }, []);

  const fetchBookmarks = useCallback(async () => {
    try {
      const res = await fetch("/api/bookmarks");
      if (res.ok) {
        const data = await res.json();
        setBookmarks(data);
      }
    } catch (e) {
      console.error("Failed to fetch bookmarks:", e);
    }
  }, []);

  useEffect(() => {
    fetchEngines();
    fetchBookmarks();
  }, [fetchEngines, fetchBookmarks]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        const input = document.querySelector<HTMLInputElement>(
          'input[type="text"][placeholder*="搜索"]'
        );
        input?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <main className="relative w-full h-screen flex flex-col overflow-hidden">
      {/* Subtle radial gradient background */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.08) 0%, transparent 60%)",
        }}
      />

      {/* Content area with padding */}
      <div className="relative z-10 flex-1 flex flex-col p-3">
        {/* Top section: Search Bar */}
        <div className="flex items-start justify-center pt-[15vh] mb-8">
          <div className="w-full max-w-2xl">
            {/* Logo / Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-2"
                  style={{ fontFamily: "var(--font-display)" }}>
                LimitPages
              </h1>
              <p className="text-sm text-[var(--color-text-muted)]">
                快速访问，个性管理
              </p>
            </div>

            <SearchBar
              engines={engines}
              selectedEngine={selectedEngine}
              onEngineChange={setSelectedEngine}
            />
          </div>
        </div>

        {/* Bottom section: Bookmark Panel */}
        <div className="mt-auto">
          <BookmarkPanel
            bookmarks={bookmarks}
            onRefresh={fetchBookmarks}
          />
        </div>
      </div>
    </main>
  );
}
