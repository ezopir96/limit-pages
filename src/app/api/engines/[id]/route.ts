import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const engineSchema = z.object({
  name: z.string().min(1).max(50).optional(),
  url: z.string().min(1).optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
  isDefault: z.boolean().optional(),
  order: z.number().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const engine = await prisma.searchEngine.findUnique({
      where: { id },
    });
    if (!engine) {
      return NextResponse.json({ error: "Engine not found" }, { status: 404 });
    }
    return NextResponse.json(engine);
  } catch (error) {
    console.error("GET /api/engines/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch engine" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data = engineSchema.parse(body);

    const engine = await prisma.searchEngine.update({
      where: { id },
      data,
    });

    return NextResponse.json(engine);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.errors },
        { status: 400 }
      );
    }
    console.error("PUT /api/engines/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update engine" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const engine = await prisma.searchEngine.findUnique({ where: { id } });
    if (!engine) {
      return NextResponse.json({ error: "Engine not found" }, { status: 404 });
    }
    if (engine.isDefault) {
      return NextResponse.json(
        { error: "Cannot delete default engines" },
        { status: 403 }
      );
    }

    await prisma.searchEngine.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/engines/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete engine" },
      { status: 500 }
    );
  }
}
