import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

function buildTree(
  items: {
    id: string;
    type: string;
    name: string;
    url: string | null;
    iconUrl: string | null;
    order: number;
    isExpanded: boolean;
    parentId: string | null;
    createdAt: Date;
    updatedAt: Date;
  }[]
): unknown[] {
  const map = new Map<string, unknown>();
  const roots: unknown[] = [];

  for (const item of items) {
    map.set(item.id, { ...item, children: [] });
  }

  for (const item of items) {
    const node = map.get(item.id)!;
    if (item.parentId && map.has(item.parentId)) {
      (map.get(item.parentId) as { children: unknown[] }).children.push(node);
    } else if (!item.parentId) {
      roots.push(node);
    }
  }

  return roots;
}

export async function GET() {
  try {
    const bookmarks = await prisma.bookmark.findMany({
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });

    const tree = buildTree(bookmarks);
    return NextResponse.json(tree);
  } catch (error) {
    console.error("GET /api/bookmarks error:", error);
    return NextResponse.json(
      { error: "Failed to fetch bookmarks" },
      { status: 500 }
    );
  }
}
