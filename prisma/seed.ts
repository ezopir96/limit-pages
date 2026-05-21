import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const defaultEngines = [
  {
    name: "Google",
    url: "https://www.google.com/search?q={q}",
    icon: "G",
    color: "#4285f4",
    isDefault: true,
    order: 0,
  },
  {
    name: "Bing",
    url: "https://www.bing.com/search?q={q}",
    icon: "B",
    color: "#008373",
    isDefault: false,
    order: 1,
  },
  {
    name: "百度",
    url: "https://www.baidu.com/s?wd={q}",
    icon: "百",
    color: "#2932e1",
    isDefault: false,
    order: 2,
  },
  {
    name: "DuckDuckGo",
    url: "https://duckduckgo.com/?q={q}",
    icon: "D",
    color: "#de5833",
    isDefault: false,
    order: 3,
  },
];

interface SeedBookmark {
  type: "directory" | "url";
  name: string;
  order: number;
  url?: string;
  iconUrl?: string;
  children?: Omit<SeedBookmark, "children">[];
}

const sampleBookmarks: SeedBookmark[] = [
  {
    type: "directory",
    name: "开发工具",
    order: 0,
    children: [
      {
        type: "url",
        name: "GitHub",
        url: "https://github.com",
        iconUrl: "https://www.google.com/s2/favicons?domain=github.com&sz=64",
        order: 0,
      },
      {
        type: "url",
        name: "Vercel",
        url: "https://vercel.com",
        iconUrl: "https://www.google.com/s2/favicons?domain=vercel.com&sz=64",
        order: 1,
      },
      {
        type: "url",
        name: "npm",
        url: "https://www.npmjs.com",
        iconUrl: "https://www.google.com/s2/favicons?domain=npmjs.com&sz=64",
        order: 2,
      },
    ],
  },
  {
    type: "directory",
    name: "AI 工具",
    order: 1,
    children: [
      {
        type: "url",
        name: "ChatGPT",
        url: "https://chatgpt.com",
        iconUrl: "https://www.google.com/s2/favicons?domain=chatgpt.com&sz=64",
        order: 0,
      },
      {
        type: "url",
        name: "Claude",
        url: "https://claude.ai",
        iconUrl: "https://www.google.com/s2/favicons?domain=claude.ai&sz=64",
        order: 1,
      },
    ],
  },
];

async function seed() {
  console.log("🌱 Seeding database...");

  await prisma.searchEngine.deleteMany();
  await prisma.bookmark.deleteMany();

  for (const engine of defaultEngines) {
    await prisma.searchEngine.create({ data: engine });
  }
  console.log("✅ Default search engines created");

  for (const bookmark of sampleBookmarks) {
    await prisma.bookmark.create({
      data: {
        type: bookmark.type,
        name: bookmark.name,
        url: bookmark.url ?? null,
        iconUrl: bookmark.iconUrl ?? null,
        order: bookmark.order,
        children: {
          create: bookmark.children?.map((child) => ({
            type: child.type,
            name: child.name,
            url: child.url,
            iconUrl: child.iconUrl,
            order: child.order,
          })),
        },
      },
    });
  }
  console.log("✅ Sample bookmarks created");

  console.log("🎉 Seeding complete!");
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
