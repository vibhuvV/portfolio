import assert from "node:assert/strict";
import { once } from "node:events";
import { readdir } from "node:fs/promises";
import { after, before, test } from "node:test";
import { canonicalUrl, publicUrl } from "../app/lib/public-url.mjs";
import { createPagesServer } from "./preview-pages.mjs";

let server;
let origin;

before(async () => {
  server = await createPagesServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server?.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

const get = (path, options) => fetch(`${origin}${path}`, options);

async function getHtml(path) {
  const response = await get(path);
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get("content-type"), /text\/html/);
  return response.text();
}

test("serves Home, all prerendered posts, and their route data at the domain root", async () => {
  const home = await getHtml("/");
  const index = await getHtml("/blogs/");
  assert.ok(index.includes('href="/"'));
  assert.ok(home.includes(`href="/blogs"`));

  const posts = (await readdir(new URL("../app/blogs/", import.meta.url)))
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.slice(0, -3));
  const paths = ["/_root.data", "/blogs.data", "/__manifest"];
  for (const slug of posts) {
    assert.ok(index.includes(`href="/blogs/${slug}"`), slug);
    await getHtml(`/blogs/${slug}/`);
    paths.push(`/blogs/${slug}.data`);
  }
  for (const path of paths) {
    const response = await get(`${path}`);
    assert.equal(response.status, 200, path);
    assert.doesNotMatch(response.headers.get("content-type"), /text\/html/);
    await response.arrayBuffer();
  }

  const assets = [...home.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)]
    .map(([, path]) => path);
  assert.ok(assets.length > 0);
  for (const path of new Set(assets)) {
    const response = await get(path, { method: "HEAD" });
    assert.equal(response.status, 200, path);
    assert.doesNotMatch(response.headers.get("content-type"), /text\/html/);
  }
});

test("article cross-links use root URLs", async () => {
  const build = await getHtml("/blogs/build-ssg-blog/");
  const deploy = await getHtml("/blogs/deploy-ssg-blog-github/");
  const articleBody = (html) =>
    html.split('<div class="prose">')[1].split('<footer class="article-footer">')[0];
  assert.ok(articleBody(build).includes(`href="/blogs/deploy-ssg-blog-github"`));
  assert.equal(articleBody(deploy).split(`href="/blogs/build-ssg-blog"`).length - 1, 2);
  assert.doesNotMatch(build + deploy, /href="\/portfolio(?:\/|")/);
});

test("canonical URLs match the sitemap and served pages", async () => {
  const sitemap = await (await get("/sitemap.xml")).text();
  const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => url);
  const articles = (await readdir(new URL("../app/blogs/", import.meta.url)))
    .filter((name) => name.endsWith(".md"))
    .map((name) => canonicalUrl(`blogs/${name.slice(0, -3)}`));
  assert.deepEqual(locations.sort(), [canonicalUrl(), canonicalUrl("blogs"), ...articles].sort());

  for (const url of locations) {
    const html = await getHtml(new URL(url).pathname);
    assert.ok(html.includes(`<link rel="canonical" href="${url}"/>`), url);
    assert.ok(html.includes(`property="og:url" content="${url}"`), url);

    if (articles.includes(url)) {
      assert.ok(html.includes('property="og:type" content="article"'), url);
      const [, json] = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/) ?? [];
      const article = JSON.parse(json);
      assert.equal(article["@type"], "BlogPosting");
      assert.equal(article.url, url);
      assert.equal(article.author.url, canonicalUrl());
    }
  }

  const robots = await (await get("/robots.txt")).text();
  assert.ok(robots.includes(`Sitemap: ${publicUrl("sitemap.xml")}`));
});

test("serves a standalone 404 for missing pages and route data", async () => {
  for (const path of ["/not-a-page", "/blogs/missing.data", "/portfolio.data"]) {
    const response = await get(path, { redirect: "manual" });
    assert.equal(response.status, 404, path);
    assert.equal(response.headers.get("location"), null);
    const body = await response.text();
    assert.match(body, /<h1>Page not found<\/h1>/);
    assert.ok(body.includes('href="/"'));
    assert.ok(body.includes('href="/blogs/"'));
    assert.doesNotMatch(body, /location\.replace|http-equiv="refresh"/i);
  }
});
