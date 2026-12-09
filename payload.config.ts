import path from "path";
import { fileURLToPath } from "url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { seoPlugin } from "@payloadcms/plugin-seo";
import { ru } from "@payloadcms/translations/languages/ru";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Articles } from "./src/payload/collections/Articles";
import { Cases } from "./src/payload/collections/Cases";
import { Media } from "./src/payload/collections/Media";
import { Users } from "./src/payload/collections/Users";
import { siteEditor } from "./src/payload/editor";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://central-adv.ru"
).replace(/\/$/, "");
const isProduction = process.env.NODE_ENV === "production";

const extraOrigins = (process.env.PAYLOAD_CSRF_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const publicPath: Record<string, string> = { articles: "blog", cases: "cases" };

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname, "src") },
    meta: { titleSuffix: " — Central ADV" },
  },
  collections: [Users, Media, Articles, Cases],
  editor: siteEditor,
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  graphQL: { disable: true },
  // Cookie auth is restricted to the site origin in production; dev accepts any origin.
  csrf: isProduction ? [siteUrl, ...extraOrigins] : [],
  i18n: { supportedLanguages: { ru }, fallbackLanguage: "ru" },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || "" },
    // Own schema keeps Payload tables apart from the support-chat tables.
    schemaName: "payload",
    migrationDir: path.resolve(dirname, "src/migrations"),
    // Schema auto-sync is for development only; production uses `payload migrate`.
    push: !isProduction,
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ["articles", "cases"],
      uploadsCollection: "media",
      fields: ({ defaultFields }) => [
        ...defaultFields,
        {
          name: "keywords",
          label: "Ключевые слова",
          type: "text",
          admin: { description: "Через запятую." },
        },
      ],
      generateTitle: ({ doc }) => String(doc?.title ?? ""),
      generateDescription: ({ doc }) => String(doc?.summary ?? ""),
      generateURL: ({ doc, collectionConfig }) =>
        `${siteUrl}/${publicPath[collectionConfig?.slug ?? ""] ?? ""}/${doc?.slug ?? ""}`,
    }),
  ],
});
