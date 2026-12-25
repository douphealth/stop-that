// Rewrites src/data/guide-index.json from guides.json and app-pages.json. Run after adding or renaming a page:
//   node scripts/guide-index.mjs
import fs from "node:fs";

const data = new URL("../src/data/", import.meta.url);
const read = (name) => JSON.parse(fs.readFileSync(new URL(name, data), "utf8"));
const index = {
  apps: read("app-pages.json").map(({ slug, app, title }) => ({ slug, app, title })),
  pages: read("guides.json").map(({ slug, app, title, variants }) => ({
    slug,
    app,
    title,
    fixes: Object.fromEntries(variants.map((v) => [v.fix, v.id])),
  })),
};
fs.writeFileSync(new URL("guide-index.json", data), JSON.stringify(index, null, 2) + "\n");
console.log(`${index.pages.length} fix pages, ${index.apps.length} app pages`);
