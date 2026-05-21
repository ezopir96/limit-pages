"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, FolderOpen, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { DirectoryTree } from "@/components/DirectoryTree";
import { AddBookmarkModal } from "@/components/Modals/AddBookmarkModal";
import type { Bookmark, ModalState } from "@/types";

interface BookmarkPanelProps {
  bookmarks: Bookmark[];
  onRefresh: () => void;
}

export function BookmarkPanel({ bookmarks, onRefresh }: BookmarkPanelProps) {
  const [expanded, setExpanded] = useState(true);
  const [modal, setModal] = useState<ModalState | null>(null);

  const handlePanelClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("[data-tree-item]") || target.closest("[data-no-blank]")) {
      return;
    }
    setModal({
      type: "add-directory",
      parentId: null,
    });
  };

  return (
    <>
      <motion.div
        initial={false}
        animate={{
          width: expanded ? 300 : 48,
        }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
        className={cn(
          "fixed right-3 top-3 bottom-3 z-40",
          "flex flex-col",
          "rounded-2xl",
          "glass border border-[var(--color-border)]",
          "overflow-hidden"
        )}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setExpanded(!expanded)}
          className={cn(
            "absolute -left-3 top-1/2 -translate-y-1/2 z-50",
            "w-6 h-12 rounded-full",
            "glass border border-[var(--color-border)]",
            "flex items-center justify-center",
            "hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer"
          )}
          title={expanded ? "收起面板" : "展开面板"}
        >
          <ChevronRight
            className={cn(
              "w-3.5 h-3.5 text-[var(--color-text-secondary)] transition-transform duration-200",
              expanded && "rotate-180"
            )}
          />
        </button>

        {/* Header */}
        <div
          className={cn(
            "flex items-center justify-between px-3 h-11 shrink-0",
            "border-b border-[var(--color-border)]",
            "text-sm font-medium text-[var(--color-text-secondary)]"
          )}
        >
          <AnimatePresence mode="wait">
            {expanded && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-2"
              >
                <FolderOpen className="w-4 h-4" />
                收藏夹
              </motion.span>
            )}
          </AnimatePresence>
          {expanded && (
            <button
              onClick={() =>
                setModal({ type: "add-directory", parentId: null })
              }
              className={cn(
                "ml-auto w-6 h-6 rounded-md flex items-center justify-center",
                "hover:bg-[var(--color-bg-elevated)] text-[var(--color-text-muted)]",
                "hover:text-[var(--color-text-secondary)] transition-colors cursor-pointer"
              )}
              title="添加根目录"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Tree Content */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex-1 overflow-y-auto overflow-x-hidden py-2"
              onClick={handlePanelClick}
              data-no-blank="false"
            >
              {bookmarks.length === 0 ? (
                <div className="px-4 py-8 text-center">
                  <p className="text-sm text-[var(--color-text-muted)]">
                    暂无收藏
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1">
                    点击此处添加根目录
                  </p>
                </div>
              ) : (
                <DirectoryTree
                  items={bookmarks}
                  onModalOpen={setModal}
                  level={0}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AddBookmarkModal
        open={modal !== null}
        onOpenChange={(open) => !open && setModal(null)}
        modal={modal}
        onSuccess={() => {
          setModal(null);
          onRefresh();
        }}
      />
    </>
  );
}
