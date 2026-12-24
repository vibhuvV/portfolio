import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { postPath, publishedIndex, weekOf } from "./content.mjs";
import { draftArticle, nvidiaClient, selectTopic } from "./model.mjs";

async function readApiKey() {
  if (process.env.NVIDIA_API_KEY) return process.env.NVIDIA_API_KEY;
  if (!process.stdin.isTTY) throw new Error("Run this command in Terminal to enter the NVIDIA API key.");

  const muted = new Writable({
    write(_chunk, _encoding, callback) { callback(); },
  });
  const input = createInterface({ input: process.stdin, output: muted, terminal: true });
  const cancelled = new AbortController();
  input.once("SIGINT", () => cancelled.abort());
  process.stderr.write("NVIDIA API key (hidden): ");
  try {
    return (await input.question("", { signal: cancelled.signal })).trim();
  } finally {
    input.close();
    process.stderr.write("\n");
  }
}

async function preview() {
  const model = process.env.NVIDIA_MODEL_ID || "nvidia/nemotron-3.5-lightning-30b-a3b";
  const editorial = JSON.parse(await readFile(".github/blog-editorial.json", "utf8"));
  const index = await publishedIndex();
  console.log(`Loaded ${index.length} published titles and tags. Using ${model}.`);
  const request = async (url, options) => {
    const response = await fetch(url, options);
    console.log(`  NVIDIA HTTP ${response.status}`);
    return response;
  };
  const client = nvidiaClient(await readApiKey(), model, request);
  const ask = async (system, prompt, maxTokens, format) => {
    const task = prompt.task.split(".")[0];
    const stage = prompt.correction ? `Retry: ${task}` : task;
    console.log(`- ${stage} (${maxTokens}-token limit)`);
    if (prompt.correction) console.log(`  ${prompt.correction}`);
    const result = await client(system, prompt, maxTokens, format);
    console.log(format === "text" ? "  Received Markdown." : "  Received JSON.");
    return result;
  };
  const { topic, reason } = await selectTopic(ask, editorial, index);
  if (!topic) {
    console.log(reason);
    return;
  }
  console.log(`Selected: ${topic.title}`);
  const now = new Date();
  const week = weekOf(now);
  const path = postPath(topic.slug);
  const markdown = await draftArticle(ask, topic, { week, date: now.toISOString().slice(0, 10), index });
  const destination = join(await mkdtemp(join(tmpdir(), "portfolio-blog-draft-")), basename(path));
  await writeFile(destination, markdown, { flag: "wx", mode: 0o600 });
  console.log(`Validated Markdown saved to ${destination}`);
}

try {
  await preview();
} catch (error) {
  console.error(error.name === "AbortError" ? "Preview cancelled." : error.message);
  process.exitCode = 1;
}
