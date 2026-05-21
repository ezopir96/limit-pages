import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const bookmarkSchema = z.object({
  type: z.enum(["directory", "url"]),
  name: z.string().min(1).max(50),
  url: z.string().optional().nullable(),
  iconUrl: z.string().optional().nullable(),
  parentId: z.string().optional().nullable(),
  order: z.number().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = bookmarkSchema.parse(body);

    const maxOrder = await prisma.bookmark.aggregate({
      where: { parentId: data.parentId ?? null },
      _max: { order: true },
    });

    const bookmark = await prisma.bookmark.create({
      data: {
        type: data.type,
        name: data.name,
        url: data.type === "url" ? data.url : null,
        iconUrl: data.type === "url" ? data.iconUrl : null,
        parentId: data.parentId ?? null,
        order: data.order ?? (maxOrder._max.order ?? -1) + 1,
      },
    });

    return NextResponse.json(bookmark, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.errors },
        { status: 400 }
      );
    }
    console.error("POST /api/bookmarks error:", error);
    return NextResponse.json(
      { error: "Failed to create bookmark" },
      { status: 500 }
    );
  }
}
