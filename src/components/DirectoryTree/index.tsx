"use client";

import { useState } from "react";
import { ChevronRight, Link, Folder } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import type { Bookmark, ModalState } from "@/types";

interface DirectoryTreeProps {
  items: Bookmark[];
  onModalOpen: (state: ModalState) => void;
  level: number;
}

export function DirectoryTree({
  items,
  onModalOpen,
  level,
}: DirectoryTreeProps) {
  return (
    <div className={cn("select-none")}>
      {items
        .sort((a, b) => a.order - b.order)
        .map((item) =>
          item.type === "directory" ? (
            <DirectoryNode
              key={item.id}
              item={item}
              onModalOpen={onModalOpen}
              level={level}
            />
          ) : (
            <UrlNode
              key={item.id}
              item={item}
              onModalOpen={onModalOpen}
              level={level}
            />
          )
        )}
    </div>
  );
}

interface NodeProps {
  item: Bookmark;
  onModalOpen: (state: ModalState) => void;
  level: number;
}

function DirectoryNode({ item, onModalOpen, level }: NodeProps) {
  const [expanded, setExpanded] = useState(item.isExpanded);
  const children = (item.children || []).sort((a, b) => a.order - b.order);

  const toggle = async () => {
    try {
      await fetch(`/api/bookmarks/${item.id}/expand`, { method: "PATCH" });
      setExpanded(!expanded);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div data-tree-item="true">
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div>
            <button
              onClick={toggle}
              className={cn(
                "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg",
                "hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer",
                "group"
              )}
              style={{ paddingLeft: `${level * 12 + 8}px` }}
            >
              <ChevronRight
                className={cn(
                  "w-3.5 h-3.5 text-[var(--color-text-muted)] shrink-0 transition-all duration-150",
                  expanded && "rotate-90"
                )}
              />
              <Folder
                className={cn(
                  "w-4 h-4 text-[var(--color-accent)] shrink-0"
                )}
              />
              <span className="text-sm text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] truncate">
                {item.name}
              </span>
              <span className="ml-auto text-xs text-[var(--color-text-muted)] opacity-0 group-hover:opacity-100 transition-opacity">
                {children.length}
              </span>
            </button>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem
            onClick={() =>
              onModalOpen({ type: "add-directory", parentId: item.id })
            }
          >
            <Folder className="w-4 h-4" />
            添加子目录
          </ContextMenuItem>
          <ContextMenuItem
            onClick={() =>
              onModalOpen({ type: "add-url", parentId: item.id })
            }
          >
            <Link className="w-4 h-4" />
            添加网址
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            onClick={() =>
              onModalOpen({ type: "edit-directory", data: item })
            }
          >
            重命名
          </ContextMenuItem>
          <ContextMenuItem
            variant="danger"
            onClick={() =>
              onModalOpen({ type: "delete", data: item })
            }
          >
            删除目录
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>

      {expanded && children.length > 0 && (
        <div>
          <DirectoryTree
            items={children}
            onModalOpen={onModalOpen}
            level={level + 1}
          />
        </div>
      )}
    </div>
  );
}

function UrlNode({ item, onModalOpen, level }: NodeProps) {
  const openUrl = () => {
    if (item.url) {
      window.open(item.url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div data-tree-item="true">
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <button
            onClick={openUrl}
            className={cn(
              "w-full flex items-center gap-2 px-2 py-1.5 rounded-lg",
              "hover:bg-[var(--color-bg-elevated)] transition-colors cursor-pointer",
              "group"
            )}
            style={{ paddingLeft: `${level * 12 + 26}px` }}
          >
            <div
              className="w-4 h-4 rounded shrink-0 overflow-hidden bg-[var(--color-bg-surface)] flex items-center justify-center"
            >
              {item.iconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.iconUrl}
                  alt=""
                  className="w-3 h-3 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              ) : (
                <Link className="w-3 h-3 text-[var(--color-text-muted)]" />
              )}
            </div>
            <span className="text-sm text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)] truncate">
              {item.name}
            </span>
          </button>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={openUrl}>在新标签页打开</ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem
            onClick={() =>
              onModalOpen({ type: "edit-url", data: item })
            }
          >
            编辑
          </ContextMenuItem>
          <ContextMenuItem
            variant="danger"
            onClick={() =>
              onModalOpen({ type: "delete", data: item })
            }
          >
            删除
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}
