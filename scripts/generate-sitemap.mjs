// Publish the same canonical URLs used by the prerendered route metadata.
import { readdir, writeFile } from "node:fs/promises";
import { canonicalUrl, publicUrl } from "../app/lib/public-url.mjs";

const blogs = await readdir(new URL("../app/blogs/", import.meta.url));
const routes = [
  "",
  "blogs",
  ...blogs.filter((file) => file.endsWith(".md")).map((file) => `blogs/${file.slice(0, -3)}`),
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((route) => `  <url><loc>${canonicalUrl(route)}</loc></url>`).join("\n")}
</urlset>
`;

const output = new URL("../build/client/", import.meta.url);
const robots = `User-agent: *
Allow: /

Sitemap: ${publicUrl("sitemap.xml")}
`;

await Promise.all([
  writeFile(new URL("sitemap.xml", output), sitemap),
  writeFile(new URL("robots.txt", output), robots),
]);
console.log(`sitemap.xml written with ${routes.length} URLs`);
