import path from "path";

import type { CollectionConfig } from "payload";

import { staffOnly } from "../access";

export const mediaDir = path.resolve(
  /* turbopackIgnore: true */ process.cwd(),
  process.env.MEDIA_DIR || "./media",
);

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Медиафайл", plural: "Медиа" },
  admin: {
    useAsTitle: "alt",
    defaultColumns: ["filename", "alt", "updatedAt"],
    group: "Контент",
  },
  access: {
    read: () => true,
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  upload: {
    staticDir: mediaDir,
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/svg+xml"],
    formatOptions: { format: "webp", options: { quality: 82 } },
    adminThumbnail: "thumbnail",
    imageSizes: [
      {
        name: "thumbnail",
        width: 400,
        height: 300,
        position: "centre",
        formatOptions: { format: "webp", options: { quality: 80 } },
      },
      {
        name: "card",
        width: 768,
        formatOptions: { format: "webp", options: { quality: 80 } },
      },
      {
        name: "tablet",
        width: 1280,
        formatOptions: { format: "webp", options: { quality: 82 } },
      },
      {
        name: "desktop",
        width: 1920,
        formatOptions: { format: "webp", options: { quality: 82 } },
      },
    ],
  },
  fields: [
    {
      name: "alt",
      label: "Альтернативный текст",
      type: "text",
      required: true,
      admin: { description: "Описание изображения для скринридеров и SEO." },
    },
  ],
};
