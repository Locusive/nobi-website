// Frozen public-page cohort from the 2026-11-27 sitemap. New slugs stay out of the test.
import { readFileSync } from "node:fs";

const rows = readFileSync(new URL("./data/serp-title-cohort-20261127.csv", import.meta.url), "utf8")
  .trimEnd().split(/\r?\n/);
if (rows.shift() !== "slug,group") throw new Error("Invalid saved-search title cohort header");

const groups = new Map();
for (const row of rows) {
  const [slug, group, extra] = row.split(",");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)
      || !["control", "treatment"].includes(group) || extra !== undefined || groups.has(slug)) {
    throw new Error("Invalid saved-search title cohort row");
  }
  groups.set(slug, group);
}

export function savedSearchTitleGroup(slug) {
  return groups.get(slug) ?? null;
}
