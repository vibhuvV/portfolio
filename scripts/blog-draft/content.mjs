import { execFileSync } from "node:child_process";
import { readFile, readdir } from "node:fs/promises";
import parseFrontMatter from "front-matter";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ReactMarkdown from "react-markdown";

export const BLOG_DIR = "app/blogs";
export const BRANCH_PREFIX = "generated/blog/";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const maxSlugLength = 80;

export function isSlug(value) {
  return typeof value === "string" && value.length <= maxSlugLength && slugPattern.test(value);
}

export function postPath(slug) {
  if (!isSlug(slug)) throw new Error("Expected a lowercase kebab-case article slug.");
  return `${BLOG_DIR}/${slug}.md`;
}

export function weekOf(timestamp) {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) throw new Error("Invalid workflow timestamp.");
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function parseArticle(markdown) {
  try {
    return parseFrontMatter(markdown);
  } catch {
    throw new Error("Article has invalid YAML front matter.");
  }
}

export async function publishedIndex() {
  const entries = await readdir(BLOG_DIR, { withFileTypes: true });
  return Promise.all(entries.filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map(async ({ name }) => {
      const path = `${BLOG_DIR}/${name}`;
      const { attributes } = parseArticle(await readFile(path, "utf8"));
      if (typeof attributes?.title !== "string" || !attributes.title.trim()) {
        throw new Error(`Missing article title in ${path}.`);
      }
      return {
        path,
        slug: name.slice(0, -3),
        title: attributes.title,
        tags: Array.isArray(attributes.tags) ? attributes.tags.filter((tag) => typeof tag === "string") : [],
        generatedWeek: attributes.generatedWeek,
      };
    }));
}

export function normalizedTitle(title) {
  return title.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function exactDuplicate(topic, index) {
  return index.find((post) => normalizedTitle(post.title) === normalizedTitle(topic.title)
    || post.slug.toLowerCase() === topic.slug || post.path.toLowerCase() === postPath(topic.slug));
}

export function makeMarkdown(topic, article, week, date) {
  return [
    "---",
    `title: ${JSON.stringify(topic.title)}`,
    `description: ${JSON.stringify(article.description)}`,
    `datetime: ${JSON.stringify(date)}`,
    `tags: ${JSON.stringify(topic.tags)}`,
    `generatedWeek: ${JSON.stringify(week)}`,
    "---",
    "",
    article.body.trim(),
    "",
  ].join("\n");
}

function plainText(node) {
  return node.children ? node.children.map(plainText).join("") : (node.value ?? node.alt ?? "");
}

function inspectMarkdown(markdown) {
  const headings = [];
  const paragraphs = [];
  const links = new Set();
  let hasCode = false;
  function visit(node) {
    if (node.type === "html") throw new Error("Use Markdown instead of raw HTML in generated articles.");
    if (node.type === "heading") {
      if (node.depth === 1 || (headings.length === 0 && node.depth !== 2)) {
        throw new Error("Start article sections at H2 and omit an H1 in the body.");
      }
      headings.push({ depth: node.depth, text: plainText(node) });
    }
    if (node.type === "paragraph") paragraphs.push(plainText(node));
    if (node.type === "code") hasCode = true;
    if (["link", "image", "definition"].includes(node.type)) links.add(node.url);
    node.children?.forEach(visit);
  }
  renderToStaticMarkup(createElement(ReactMarkdown, {
    children: markdown,
    remarkPlugins: [() => visit],
  }));
  return { headings, paragraphs, links: [...links], hasCode };
}

export function validateArticle(markdown, path, week, index) {
  const slug = path.slice(BLOG_DIR.length + 1, -3);
  if (postPath(slug) !== path) throw new Error("Only a single Markdown file in app/blogs is allowed.");
  if (typeof markdown !== "string" || Buffer.byteLength(markdown) > 50_000) {
    throw new Error("Article is missing or exceeds 50 KB.");
  }
  const { attributes, body } = parseArticle(markdown);
  const { title, description, datetime, tags, generatedWeek } = attributes ?? {};
  if (typeof title !== "string" || !normalizedTitle(title) || title.length > 160 || /[\r\n]/.test(title)) {
    throw new Error("Article needs a single-line title of at most 160 characters.");
  }
  if (typeof description !== "string" || !description.trim() || /[\r\n]/.test(description)) {
    throw new Error("Article needs a nonempty, single-line description.");
  }
  if (!isDate(datetime) || !/^datetime:[ \t]*(["'])\d{4}-\d{2}-\d{2}\1[ \t]*\r?$/m.test(markdown.split(/^---\r?$/m)[1] ?? "")) {
    throw new Error("Quote the article date in YYYY-MM-DD format.");
  }
  if (!isDate(week) || weekOf(week) !== week || generatedWeek !== week || Object.hasOwn(attributes, "draft")) {
    throw new Error("Preserve the branch’s generatedWeek marker and omit a draft field.");
  }
  if (tags !== undefined && (!Array.isArray(tags) || !tags.every(isSlug))) {
    throw new Error("Article tags must be a list of lowercase kebab-case strings.");
  }
  if (exactDuplicate({ title, slug }, index)) throw new Error("Article title, slug, or path already exists.");
  if (index.some((post) => post.generatedWeek === week)) throw new Error("The week already has an article.");
  const details = inspectMarkdown(body);
  const sectionCount = details.headings.filter(({ depth }) => depth === 2).length;
  const wordCount = details.paragraphs.join(" ").match(/\S+/gu)?.length ?? 0;
  if (sectionCount < 2 || wordCount < 150) {
    throw new Error(`Article needs at least two H2 sections and 150 words of prose (found ${sectionCount} H2 section(s) and ${wordCount} prose words).`);
  }
  for (const link of details.links) {
    if (/[\u0000-\u0020\u007f\\]/.test(link) || !/^(?:https:\/\/|\/(?!\/)|#)/.test(link)) {
      throw new Error("Use HTTPS links, root-relative site links, or in-page fragments.");
    }
    const url = new URL(link, "https://site.invalid");
    if (url.username || url.password) throw new Error("Article links cannot include credentials.");
    if (link.startsWith("/") && url.pathname.startsWith("/blogs/")) {
      const target = url.pathname.slice("/blogs/".length).replace(/\/$/, "");
      if (target && target !== slug && !index.some((post) => post.slug === target)) {
        throw new Error("Article links to a blog route that does not exist.");
      }
    }
  }
  return { title, description, ...details };
}

function reviewText(value, limit = 220) {
  return value.replace(/\s+/gu, " ").trim().slice(0, limit)
    .replace(/[@<>#*_[\]`|&\\]/gu, "\\$&");
}

export function reviewBody(article, path) {
  const sections = article.headings.filter(({ depth }) => depth === 2).slice(0, 4);
  const claims = article.paragraphs.filter((paragraph) => /browser|support|version|performance|compatib|\b\d+(?:\.\d+)?\s?(?:ms|%)/i.test(paragraph));
  const excerpts = (claims.length ? claims : article.paragraphs).slice(0, 3);
  return [
    "AI-generated draft for human review. Check the technical claims and sources before merging.",
    "",
    "## TL;DR",
    reviewText(article.description),
    "",
    "## Key points",
    ...sections.map(({ text }) => `- ${reviewText(text)}`),
    "",
    `Markdown: \`${path}\``,
    "",
    "## Review checklist",
    ...excerpts.map((excerpt) => `- [ ] Verify the passage beginning “${reviewText(excerpt, 140)}”.`),
    ...(article.hasCode ? ["- [ ] Run the code examples and check the stated behavior."] : []),
    ...article.links.slice(0, 8).map((link) => `- [ ] Review the destination and context for ${reviewText(link)}.`),
    ...(article.links.length > 8 ? ["- [ ] Review the remaining links in the article."] : []),
  ].join("\n");
}

export async function validateGeneratedPr(branch, base, head) {
  if (!branch.startsWith(BRANCH_PREFIX) || ![base, head].every((sha) => /^[a-f0-9]{40}$/.test(sha))) {
    throw new Error("Invalid generated PR inputs.");
  }
  const diff = execFileSync("git", ["diff", "--no-renames", "--name-status", "-z", `${base}...${head}`, "--"], { encoding: "utf8" });
  const parts = diff.split("\0");
  if (parts.length !== 3 || parts[0] !== "A") throw new Error("A generated PR must add exactly one file.");
  const path = parts[1];
  if (!/^app\/blogs\/[a-z0-9-]+\.md$/.test(path)) throw new Error("Generated PR must add a blog Markdown file.");
  const mode = execFileSync("git", ["ls-tree", head, "--", path], { encoding: "utf8" });
  if (!mode.startsWith("100644 blob ")) throw new Error("Generated article must be a regular Markdown file.");
  const markdown = await readFile(path, "utf8");
  const index = (await publishedIndex()).filter((post) => post.path !== path);
  validateArticle(markdown, path, branch.slice(BRANCH_PREFIX.length), index);
}
