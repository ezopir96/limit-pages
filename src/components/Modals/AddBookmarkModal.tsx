"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { isValidUrl, getFaviconUrl } from "@/lib/utils";
import type { ModalState } from "@/types";

interface AddBookmarkModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  modal: ModalState | null;
  onSuccess: () => void;
}

export function AddBookmarkModal({
  open,
  onOpenChange,
  modal,
  onSuccess,
}: AddBookmarkModalProps) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [iconUrl, setIconUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = modal?.type === "edit-url" || modal?.type === "edit-directory";
  const isDirectory = modal?.type?.includes("directory") || modal?.type === "edit-directory";
  const isUrl = modal?.type === "add-url" || modal?.type === "edit-url";

  const title =
    modal?.type === "add-directory"
      ? "添加目录"
      : modal?.type === "add-url"
      ? "添加网址"
      : modal?.type === "edit-url"
      ? "编辑网址"
      : modal?.type === "edit-directory"
      ? "重命名目录"
      : modal?.type === "delete"
      ? "确认删除"
      : "";

  useEffect(() => {
    if (open && modal) {
      setError("");
      if (modal.type === "edit-url" && modal.data) {
        setName(modal.data.name || "");
        setUrl(modal.data.url || "");
        setIconUrl(modal.data.iconUrl || "");
      } else if (modal.type === "edit-directory" && modal.data) {
        setName(modal.data.name || "");
        setUrl("");
        setIconUrl("");
      } else {
        setName("");
        setUrl("");
        setIconUrl("");
      }
    }
  }, [open, modal]);

  const handleAutoFillFavicon = () => {
    if (isValidUrl(url)) {
      setIconUrl(getFaviconUrl(url));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError(isDirectory ? "请输入目录名称" : "请输入网址名称");
      return;
    }

    if (isUrl && !url.trim()) {
      setError("请输入网址");
      return;
    }

    if (isUrl && url.trim() && !isValidUrl(url.trim())) {
      setError("请输入有效的网址");
      return;
    }

    setLoading(true);
    try {
      if (isEditing && modal?.data?.id) {
        const res = await fetch(`/api/bookmarks/${modal.data.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            ...(isUrl ? { url: url.trim(), iconUrl: iconUrl.trim() || null } : {}),
          }),
        });
        if (!res.ok) throw new Error("Update failed");
      } else {
        const res = await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: isDirectory ? "directory" : "url",
            name: name.trim(),
            url: isUrl ? url.trim() : null,
            iconUrl: isUrl
              ? iconUrl.trim() || getFaviconUrl(url.trim())
              : null,
            parentId: modal?.parentId ?? null,
          }),
        });
        if (!res.ok) throw new Error("Create failed");
      }
      onSuccess();
    } catch (err) {
      setError("操作失败，请重试");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (modal?.type === "delete") {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除「{modal.data?.name}
              」吗？{modal.data?.type === "directory" && "其下的所有子项也将被删除。"}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              取消
            </Button>
            <Button
              variant="danger"
              onClick={async () => {
                if (!modal.data?.id) return;
                setLoading(true);
                try {
                  await fetch(`/api/bookmarks/${modal.data.id}`, {
                    method: "DELETE",
                  });
                  onSuccess();
                } catch (err) {
                  setError("删除失败");
                  console.error(err);
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
            >
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {isDirectory
              ? "目录用于分组管理网址"
              : "添加常用网站到收藏夹"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              {isDirectory ? "目录名称" : "名称"}
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isDirectory ? "例如：开发工具" : "例如：GitHub"}
              maxLength={50}
              autoFocus
            />
          </div>

          {isUrl && (
            <>
              <div className="space-y-2">
                <Label htmlFor="url">网址</Label>
                <Input
                  id="url"
                  type="url"
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (!iconUrl) {
                      const fav = getFaviconUrl(e.target.value);
                      if (fav) setIconUrl(fav);
                    }
                  }}
                  placeholder="https://github.com"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="iconUrl">图标 URL</Label>
                  <button
                    type="button"
                    onClick={handleAutoFillFavicon}
                    className="text-xs text-[var(--color-accent)] hover:underline cursor-pointer"
                  >
                    自动获取
                  </button>
                </div>
                <Input
                  id="iconUrl"
                  type="url"
                  value={iconUrl}
                  onChange={(e) => setIconUrl(e.target.value)}
                  placeholder="留空自动获取 favicon"
                />
                {iconUrl && (
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-[var(--color-text-muted)]">预览:</span>
                    <div className="w-6 h-6 rounded bg-[var(--color-bg-elevated)] overflow-hidden flex items-center justify-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={iconUrl}
                        alt=""
                        className="w-4 h-4 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {error && (
            <p className="text-sm text-[var(--color-danger)]">{error}</p>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "处理中..." : isEditing ? "保存" : "添加"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
