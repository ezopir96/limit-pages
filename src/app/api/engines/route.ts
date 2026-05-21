import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const engineSchema = z.object({
  name: z.string().min(1).max(50),
  url: z.string().min(1),
  icon: z.string().optional(),
  color: z.string().optional(),
  isDefault: z.boolean().optional(),
  order: z.number().optional(),
});

export async function GET() {
  try {
    const engines = await prisma.searchEngine.findMany({
      orderBy: { order: "asc" },
    });
    return NextResponse.json(engines);
  } catch (error) {
    console.error("GET /api/engines error:", error);
    return NextResponse.json(
      { error: "Failed to fetch engines" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = engineSchema.parse(body);

    const engine = await prisma.searchEngine.create({
      data: {
        name: data.name,
        url: data.url,
        icon: data.icon ?? null,
        color: data.color ?? null,
        isDefault: data.isDefault ?? false,
        order: data.order ?? 999,
      },
    });

    return NextResponse.json(engine, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid data", details: error.errors },
        { status: 400 }
      );
    }
    console.error("POST /api/engines error:", error);
    return NextResponse.json(
      { error: "Failed to create engine" },
      { status: 500 }
    );
  }
}
