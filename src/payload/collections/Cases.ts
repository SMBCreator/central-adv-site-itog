import type { Block, CollectionConfig, Field } from "payload";

import { CASE_CATEGORIES } from "../../lib/cases-shared";
import { publishedOrStaff, staffOnly } from "../access";
import { slugField } from "../fields/slug";
import {
  revalidateAfterChange,
  revalidateAfterDelete,
} from "../hooks/revalidate";

export const CASE_SECTION_HEADINGS = [
  "Клиент и задача",
  "Аудитория и гео",
  "Стратегия и форматы",
  "Как это работает технически",
  "Как измеряли",
  "Выводы",
  "Что можно перенять",
] as const;

const cellsField = (name: string, label: string): Field => ({
  name,
  label,
  type: "array",
  labels: { singular: "Ячейка", plural: "Ячейки" },
  fields: [{ name: "cell", label: "Текст", type: "textarea", required: true }],
});

const tableFields = (): Field[] => [
  cellsField("head", "Заголовки колонок"),
  {
    name: "rows",
    label: "Строки",
    type: "array",
    labels: { singular: "Строка", plural: "Строки" },
    fields: [cellsField("cells", "Ячейки строки")],
  },
];

const blocks: Block[] = [
  {
    slug: "p",
    labels: { singular: "Абзац", plural: "Абзацы" },
    fields: [{ name: "text", label: "Текст", type: "textarea", required: true }],
  },
  {
    slug: "ul",
    labels: { singular: "Список", plural: "Списки" },
    fields: [
      {
        name: "items",
        label: "Пункты",
        type: "array",
        labels: { singular: "Пункт", plural: "Пункты" },
        minRows: 1,
        fields: [
          { name: "text", label: "Текст", type: "textarea", required: true },
        ],
      },
    ],
  },
  {
    slug: "table",
    labels: { singular: "Таблица", plural: "Таблицы" },
    fields: tableFields(),
  },
  {
    slug: "strong",
    labels: { singular: "Выделенный текст", plural: "Выделенный текст" },
    fields: [{ name: "text", label: "Текст", type: "textarea", required: true }],
  },
];

export const Cases: CollectionConfig = {
  slug: "cases",
  labels: { singular: "Кейс", plural: "Кейсы" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["number", "title", "category", "_status"],
    group: "Контент",
  },
  defaultSort: "number",
  access: {
    read: publishedOrStaff,
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    afterChange: [revalidateAfterChange("cases")],
    afterDelete: [revalidateAfterDelete("cases")],
  },
  fields: [
    {
      type: "row",
      fields: [
        {
          name: "number",
          label: "Номер",
          type: "number",
          required: true,
          unique: true,
          min: 1,
        },
        {
          name: "readingMinutes",
          label: "Минут чтения",
          type: "number",
          required: true,
          min: 1,
          defaultValue: 4,
        },
      ],
    },
    { name: "title", label: "Заголовок (H1)", type: "text", required: true },
    slugField("title"),
    {
      name: "category",
      label: "Категория",
      type: "select",
      required: true,
      options: CASE_CATEGORIES.map((category) => ({
        label: category.name,
        value: category.slug,
      })),
    },
    { name: "summary", label: "Краткое описание", type: "textarea", required: true },
    {
      name: "kpi",
      label: "Ключевые показатели",
      type: "array",
      labels: { singular: "Показатель", plural: "Показатели" },
      fields: [
        { name: "label", label: "Название", type: "text", required: true },
        { name: "value", label: "Значение", type: "text", required: true },
      ],
    },
    {
      name: "sections",
      label: "Разделы кейса",
      type: "array",
      labels: { singular: "Раздел", plural: "Разделы" },
      admin: {
        description:
          "Шаблон страницы выводит разделы по их названию, поэтому каждое название можно использовать один раз.",
      },
      validate: (value: unknown) => {
        const rows = Array.isArray(value) ? (value as { heading?: string }[]) : [];
        const headings = rows.map((row) => row.heading).filter(Boolean);
        return new Set(headings).size === headings.length
          ? true
          : "Названия разделов не должны повторяться";
      },
      fields: [
        {
          name: "heading",
          label: "Раздел",
          type: "select",
          required: true,
          options: CASE_SECTION_HEADINGS.map((heading) => ({
            label: heading,
            value: heading,
          })),
        },
        {
          name: "blocks",
          label: "Содержимое",
          type: "blocks",
          blocks,
        },
      ],
    },
    {
      name: "results",
      label: "Результаты (таблица)",
      type: "group",
      fields: tableFields(),
    },
    {
      name: "faq",
      label: "Вопросы и ответы",
      type: "array",
      labels: { singular: "Вопрос", plural: "Вопросы" },
      fields: [
        { name: "question", label: "Вопрос", type: "text", required: true },
        { name: "answer", label: "Ответ", type: "textarea", required: true },
      ],
    },
    {
      name: "related",
      label: "Похожие кейсы",
      type: "relationship",
      relationTo: "cases",
      hasMany: true,
      maxRows: 6,
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
  ],
};
