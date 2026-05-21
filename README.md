# LimitPages

极简高性能的浏览器起始页，聚焦快速访问与个性化管理。

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Database**: SQLite + Prisma ORM
- **Icons**: Lucide React
- **Animation**: Framer Motion
- **Deployment**: Vercel

## Features

- 可视化配置搜索框，支持多个搜索引擎（Google, Bing, 百度, DuckDuckGo）
- 自定义搜索引擎（添加、编辑、删除）
- 多级展开目录 + 网页列表
- 右键菜单（添加目录/网址、重命名、删除）
- 玻璃拟态暗色 UI 设计

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm

### Installation

```bash
pnpm install
```

### Database Setup

```bash
# Initialize database
pnpm db:push

# Seed with default data
pnpm db:seed
```

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

For production deployment with persistent data, you have two options:

### Option 1: Turso SQLite (Recommended)

1. Create a Turso database:

```bash
curl -L https://libsql.org/turso-install.sh | sh
turso db create limit-pages
turso db show limit-pages --url
```

2. Get the auth token from Turso dashboard

3. Set environment variables in Vercel:
   - `DATABASE_URL` = `libsql://<your-db>.turso.io?authToken=<your-token>`

4. Update `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}
```

Change to:

```prisma
datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}
```

Install Turso adapter:

```bash
pnpm add @prisma/adapter-libsql @libsql/client
```

Update `src/lib/db.ts`:

```typescript
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";

const libsql = createClient({
  url: process.env.DATABASE_URL!,
});

const adapter = new PrismaLibSQL(libsql);
const prisma = new PrismaClient({ adapter });
```

### Option 2: Vercel Postgres

Use `@vercel/postgres` adapter with Prisma for a traditional SQL database.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/engines` | List all search engines |
| POST | `/api/engines` | Create a search engine |
| PUT | `/api/engines/[id]` | Update a search engine |
| DELETE | `/api/engines/[id]` | Delete a search engine |
| GET | `/api/bookmarks` | Get all bookmarks (tree) |
| POST | `/api/bookmarks` | Create a bookmark |
| PUT | `/api/bookmarks/[id]` | Update a bookmark |
| DELETE | `/api/bookmarks/[id]` | Delete a bookmark |
| PATCH | `/api/bookmarks/[id]/expand` | Toggle expand state |
