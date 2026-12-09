import { revalidatePath } from "next/cache";
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
} from "payload";

type Section = "blog" | "cases";

function revalidateSection(
  section: Section,
  slugs: (string | undefined | null)[],
  logger: { error: (message: string) => void },
) {
  const paths = new Set<string>([`/${section}`, "/", "/sitemap.xml"]);
  for (const slug of slugs) {
    if (slug) paths.add(`/${section}/${slug}`);
  }

  try {
    for (const path of paths) revalidatePath(path);
    // Related blocks on every detail page may mention the changed document.
    revalidatePath(`/${section}/[slug]`, "page");
  } catch (error) {
    // Outside of the Next.js runtime (seed script, CLI) there is nothing to revalidate.
    logger.error(
      `revalidatePath skipped: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

export const revalidateAfterChange =
  (section: Section): CollectionAfterChangeHook =>
  ({ doc, previousDoc, req }) => {
    if (req.context?.disableRevalidate) return doc;
    revalidateSection(
      section,
      [doc?.slug, previousDoc?.slug],
      req.payload.logger,
    );
    return doc;
  };

export const revalidateAfterDelete =
  (section: Section): CollectionAfterDeleteHook =>
  ({ doc, req }) => {
    if (req.context?.disableRevalidate) return doc;
    revalidateSection(section, [doc?.slug], req.payload.logger);
    return doc;
  };
