import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const bookmark = await prisma.bookmark.findUnique({ where: { id } });
    if (!bookmark) {
      return NextResponse.json(
        { error: "Bookmark not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.bookmark.update({
      where: { id },
      data: { isExpanded: !bookmark.isExpanded },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/bookmarks/[id]/expand error:", error);
    return NextResponse.json(
      { error: "Failed to toggle expand" },
      { status: 500 }
    );
  }
}
