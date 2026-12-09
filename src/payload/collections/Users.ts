import type { CollectionConfig } from "payload";

import { adminOnly, adminOnlyField, isAdmin, isStaff } from "../access";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Пользователь", plural: "Пользователи" },
  auth: true,
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "roles"],
    group: "Система",
    hidden: ({ user }) => !isAdmin(user as { roles?: ("admin" | "editor")[] }),
  },
  access: {
    admin: ({ req }) => isStaff(req.user),
    create: async ({ req }) => {
      if (isAdmin(req.user)) return true;
      if (req.user) return false;
      // The very first account is created through the Payload "create first user" form.
      const { totalDocs } = await req.payload.count({
        collection: "users",
        overrideAccess: true,
      });
      return totalDocs === 0;
    },
    read: ({ req }) => {
      if (isAdmin(req.user)) return true;
      if (req.user) return { id: { equals: req.user.id } };
      return false;
    },
    update: ({ req }) => {
      if (isAdmin(req.user)) return true;
      if (req.user) return { id: { equals: req.user.id } };
      return false;
    },
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== "create") return data;
        const { totalDocs } = await req.payload.count({
          collection: "users",
          overrideAccess: true,
        });
        if (totalDocs === 0) data.roles = ["admin"];
        return data;
      },
    ],
  },
  fields: [
    {
      name: "roles",
      label: "Роли",
      type: "select",
      hasMany: true,
      required: true,
      defaultValue: ["editor"],
      saveToJWT: true,
      options: [
        { label: "Администратор", value: "admin" },
        { label: "Редактор", value: "editor" },
      ],
      access: { update: adminOnlyField },
      admin: {
        description:
          "Администратор управляет пользователями и контентом, редактор — только контентом.",
      },
    },
  ],
};
