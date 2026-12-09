import type { CollectionConfig } from "payload";

import { publishedOrStaff, staffOnly } from "../access";
import { slugField } from "../fields/slug";
import {
  revalidateAfterChange,
  revalidateAfterDelete,
} from "../hooks/revalidate";

export const Articles: CollectionConfig = {
  slug: "articles",
  labels: { singular: "Статья", plural: "Статьи блога" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "category", "publishedAt", "_status"],
    group: "Контент",
  },
  access: {
    read: publishedOrStaff,
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    beforeChange: [
      ({ data, operation, originalDoc }) => {
        // Bump the "modified" date unless the editor changed it by hand.
        if (operation === "update" && data.modifiedAt === originalDoc?.modifiedAt) {
          data.modifiedAt = new Date().toISOString();
        }
        return data;
      },
    ],
    afterChange: [revalidateAfterChange("blog")],
    afterDelete: [revalidateAfterDelete("blog")],
  },
  fields: [
    {
      name: "title",
      label: "Заголовок (H1)",
      type: "text",
      required: true,
    },
    slugField("title"),
    {
      name: "cardTitle",
      label: "Короткое название для карточек",
      type: "text",
      required: true,
    },
    {
      name: "category",
      label: "Рубрика",
      type: "text",
      required: true,
    },
    {
      type: "row",
      fields: [
        {
          name: "publishedAt",
          label: "Дата публикации",
          type: "date",
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } },
        },
        {
          name: "modifiedAt",
          label: "Дата обновления",
          type: "date",
          defaultValue: () => new Date().toISOString(),
          admin: { date: { pickerAppearance: "dayOnly", displayFormat: "dd.MM.yyyy" } },
        },
        {
          name: "readingMinutes",
          label: "Минут чтения",
          type: "number",
          required: true,
          min: 1,
          defaultValue: 5,
        },
      ],
    },
    {
      name: "image",
      label: "Обложка",
      type: "upload",
      relationTo: "media",
      required: true,
    },
    {
      name: "summary",
      label: "Кратко (лид-блок)",
      type: "textarea",
      required: true,
    },
    {
      name: "body",
      label: "Текст статьи",
      type: "richText",
      required: true,
    },
    {
      name: "faq",
      label: "Частые вопросы",
      type: "array",
      labels: { singular: "Вопрос", plural: "Вопросы" },
      fields: [
        { name: "question", label: "Вопрос", type: "text", required: true },
        { name: "answer", label: "Ответ", type: "textarea", required: true },
      ],
    },
    {
      name: "cta",
      label: "Призыв к действию",
      type: "group",
      fields: [
        { name: "title", label: "Заголовок", type: "text", required: true },
        { name: "text", label: "Текст", type: "textarea", required: true },
      ],
    },
    {
      name: "sources",
      label: "Источники",
      type: "array",
      labels: { singular: "Источник", plural: "Источники" },
      fields: [
        { name: "label", label: "Название", type: "text", required: true },
        { name: "href", label: "Ссылка", type: "text", required: true },
      ],
    },
  ],
};
