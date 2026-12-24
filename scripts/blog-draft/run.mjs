import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { appendFile, readFile, writeFile } from "node:fs/promises";
import {
  BRANCH_PREFIX, postPath, publishedIndex, reviewBody, validateArticle,
  validateGeneratedPr, weekOf,
} from "./content.mjs";
import { compareLink, gate, githubClient, openReview } from "./github.mjs";
import { draftArticle, nvidiaClient, selectTopic } from "./model.mjs";

const env = process.env;
const repository = env.GITHUB_REPOSITORY;
const base = env.BLOG_BASE;
const branch = `${BRANCH_PREFIX}${env.BLOG_WEEK}`;
const shaPattern = /^[a-f0-9]{40}$/;

async function summary(message) {
  if (env.GITHUB_STEP_SUMMARY) await appendFile(env.GITHUB_STEP_SUMMARY, `${message}\n`);
  else console.log(message);
}

async function output(fields) {
  if (!env.GITHUB_OUTPUT) throw new Error("Missing Actions output file.");
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value !== "string" || /[\r\n]/.test(value)) throw new Error("Invalid Actions output value.");
    await appendFile(env.GITHUB_OUTPUT, `${key}=${value}\n`);
  }
}

function checkBase() {
  if (base !== "main" || env.GITHUB_REF !== `refs/heads/${base}`) {
    throw new Error("Blog generation must run from main, the Pages publishing branch.");
  }
}

function checkoutSha() {
  return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
}

function baseSha() {
  const sha = checkoutSha();
  if (!shaPattern.test(sha) || (env.BLOG_BASE_SHA && env.BLOG_BASE_SHA !== sha)) {
    throw new Error("The checkout does not match the validated default-branch commit.");
  }
  return sha;
}

function draftContext() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(env.BLOG_WEEK ?? "") || weekOf(env.BLOG_WEEK) !== env.BLOG_WEEK) {
    throw new Error("Invalid draft week.");
  }
  const topic = JSON.parse(env.BLOG_TOPIC);
  return { topic, path: postPath(topic.slug), week: env.BLOG_WEEK };
}

function digest(markdown) {
  return createHash("sha256").update(markdown).digest("hex");
}

function askNvidia() {
  return nvidiaClient(env.NVIDIA_API_KEY, env.NVIDIA_MODEL_ID);
}

async function checkGate(github, week, readIndex) {
  const reason = await gate(github, { base, baseSha: baseSha(), week, readIndex });
  if (!reason) return true;
  const link = compareLink(repository, base, `${BRANCH_PREFIX}${week}`);
  await summary(reason.includes("manual recovery") ? `${reason} [Compare branch](${link}).` : reason);
  return false;
}

async function run() {
  const command = process.argv[2];
  if (command === "validate-pr") {
    await validateGeneratedPr(env.PR_HEAD_REF, env.PR_BASE_SHA, env.PR_HEAD_SHA);
    return;
  }
  checkBase();
  if (command === "gate") {
    const github = githubClient(repository, env.GH_TOKEN);
    if (!/^\d+$/.test(env.GITHUB_RUN_ID ?? "")) throw new Error("Missing Actions run ID.");
    const { created_at: createdAt } = await github.run(env.GITHUB_RUN_ID);
    const week = weekOf(createdAt);
    if (await checkGate(github, week)) {
      await output({ eligible: "true", week, base_sha: baseSha() });
    }
    return;
  }
  if (command === "select") {
    const editorial = JSON.parse(await readFile(".github/blog-editorial.json", "utf8"));
    const result = await selectTopic(askNvidia(), editorial, await publishedIndex());
    if (!result.topic) {
      await summary(result.reason);
      return;
    }
    await output({ selected: "true", topic: JSON.stringify(result.topic) });
    return;
  }
  if (command === "recheck") {
    const github = githubClient(repository, env.GH_TOKEN);
    const { week } = draftContext();
    if (await checkGate(github, week)) await output({ eligible: "true" });
    return;
  }
  if (command === "draft") {
    const { topic, path, week } = draftContext();
    const index = await publishedIndex();
    const date = new Date().toISOString().slice(0, 10);
    const markdown = await draftArticle(askNvidia(), topic, { week, date, index });
    await writeFile(path, markdown, { flag: "wx" });
    await output({ digest: digest(markdown) });
    return;
  }
  if (command === "save") {
    const github = githubClient(repository, env.GH_TOKEN);
    const { path, week } = draftContext();
    const markdown = await readFile(path, "utf8");
    if (digest(markdown) !== env.BLOG_ARTICLE_DIGEST) throw new Error("Article bytes changed after validation.");
    const readIndex = async () => (await publishedIndex()).filter((post) => post.path !== path);
    if (!await checkGate(github, week, readIndex)) return;
    try {
      const sha = await github.savePost(baseSha(), branch, path, markdown);
      await output({ branch, path, sha });
      await summary(`Saved \`${path}\` at \`${sha}\`. [Compare branch](${compareLink(repository, base, branch)}).`);
    } catch (error) {
      if (await github.reference(branch)) {
        await summary(`The draft ref exists. Inspect it before further attempts. [Compare branch](${compareLink(repository, base, branch)}).`);
      }
      throw error;
    }
    return;
  }
  if (command === "open") {
    if (env.BLOG_BRANCH !== branch || !shaPattern.test(env.BLOG_DRAFT_SHA ?? "")) {
      throw new Error("Invalid saved draft identity.");
    }
    const path = env.BLOG_PATH;
    if (typeof path !== "string" || postPath(path.slice("app/blogs/".length, -3)) !== path) {
      throw new Error("Invalid saved draft path.");
    }
    baseSha();
    const reader = githubClient(repository, env.GH_TOKEN);
    const writer = githubClient(repository, env.BLOG_PR_TOKEN);
    const markdown = await reader.readPost(env.BLOG_DRAFT_SHA, path);
    const article = validateArticle(markdown, path, env.BLOG_WEEK, await publishedIndex());
    const result = await openReview({ ...writer, reference: reader.reference }, {
      base, week: env.BLOG_WEEK, branch, sha: env.BLOG_DRAFT_SHA,
      title: `[Generated] ${article.title.replaceAll("@", "").trim()}`,
      body: reviewBody(article, path),
    });
    if (result.reason) {
      await summary(`${result.reason} [Compare branch](${compareLink(repository, base, branch)}).`);
      return;
    }
    await output({ url: result.pull.html_url });
    const label = result.existing ? "Found an open generated draft" : "Opened review PR";
    await summary(`${label}: [PR #${result.pull.number}](${result.pull.html_url}).`);
    return;
  }
  throw new Error("Unknown blog draft command.");
}

try {
  await run();
} catch (error) {
  const message = `Blog draft check failed. ${error.message}`;
  console.error(message);
  if (env.GITHUB_STEP_SUMMARY) await summary(message);
  process.exitCode = 1;
}
