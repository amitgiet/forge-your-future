// Per-page data for content pages (blogs, guides, hubs, chapters, clarity leaves, Hindi pages).
// The browser fetches one page's data from /__content<path>.json instead of bundling every page.
// Build: scripts/prerender.mjs writes the files into dist. Dev: the content-data plugin in vite.config.ts serves them.
import { getAllContentPages, buildPageSchema } from "./site.js";
import { DIAGRAMS } from "./diagrams.js";

export const buildPageData = (page) => {
  const diagramIds = [page.leaf?.diagramId, ...(page.diagramIds || [])].filter((id) => id && DIAGRAMS[id]);
  return {
    page,
    schema: buildPageSchema(page),
    diagrams: Object.fromEntries(diagramIds.map((id) => [id, DIAGRAMS[id]])),
  };
};

export const buildPageDataIndex = (chapters) =>
  new Map(getAllContentPages(chapters).map((page) => [page.path, buildPageData(page)]));
