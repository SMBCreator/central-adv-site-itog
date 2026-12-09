import type { Access, FieldAccess } from "payload";

export type Role = "admin" | "editor";

type UserWithRoles = { roles?: Role[] | null } | null | undefined;

export const isAdmin = (user: UserWithRoles) =>
  Boolean(user?.roles?.includes("admin"));

export const isStaff = (user: UserWithRoles) =>
  Boolean(user?.roles?.some((role) => role === "admin" || role === "editor"));

export const adminOnly: Access = ({ req }) =>
  isAdmin(req.user as UserWithRoles);

export const staffOnly: Access = ({ req }) =>
  isStaff(req.user as UserWithRoles);

export const adminOnlyField: FieldAccess = ({ req }) =>
  isAdmin(req.user as UserWithRoles);

/** Public readers see only published documents; staff see drafts too. */
export const publishedOrStaff: Access = ({ req }) => {
  if (isStaff(req.user as UserWithRoles)) return true;
  return { _status: { equals: "published" } };
};
