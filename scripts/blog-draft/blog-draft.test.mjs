import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { makeMarkdown, reviewBody, validateArticle, weekOf } from "./content.mjs";
import { gate, githubClient, openReview } from "./github.mjs";
import { draftArticle, nvidiaClient, selectTopic } from "./model.mjs";

const week = "2026-12-21";
const now = Date.parse("2026-12-23T00:00:00Z");
const baseSha = "a".repeat(40);
const sha = "b".repeat(40);
const branch = `generated/blog/${week}`;
const path = "app/blogs/frontend-draft.md";
const topic = {
  title: "Replace a focus trap with a native dialog",
  slug: "frontend-draft",
  tags: ["html"],
  question: "How can I keep focus inside a modal?",
  angle: "Walk through testing a native dialog with keyboard navigation.",
  audience: "Frontend engineers",
};
const editorial = { audience: topic.audience, subjects: ["HTML"], angles: ["A practical pattern"] };
const paragraph = "Open the dialog with its modal method so keyboard focus moves inside it. Check which element receives focus on opening and whether focus returns to the trigger when the dialog closes. Use a keyboard to test the behavior before adding custom handlers.";
const article = {
  description: "Test how a native dialog moves focus, closes on Escape, and returns focus to its trigger. Use repeatable keyboard checks to catch issues before shipping.",
  body: `${paragraph}\n\n## Open the dialog\n\n${paragraph}\n\n${paragraph}\n\n## Check keyboard navigation\n\n${paragraph}\n\n[Related article](/blogs/existing).`,
};
const index = [{ title: "HTML Can Do That", slug: "existing", path: "app/blogs/existing.md", tags: ["html"] }];
const markdown = makeMarkdown(topic, article, week, "2026-12-23");
const reviewerPull = { number: 9, html_url: "https://github.com/example/portfolio/pull/9" };

function availableRepository(overrides = {}) {
  return {
    info: async () => ({ default_branch: "main" }),
    openGenerated: async () => undefined,
    weeklyPull: async () => undefined,
    reference: async (ref) => ref === "main" ? baseSha : null,
    ...overrides,
  };
}

const gateArgs = { base: "main", baseSha, week, readIndex: async () => index, now };
const reviewArgs = { base: "main", week, branch, sha, title: topic.title, body: "Review the draft", now };

test("uses UTC Mondays and skips a stale rerun before contacting GitHub", async () => {
  assert.equal(weekOf("2026-12-27T23:59:59Z"), week);
  assert.equal(weekOf("2026-12-28T00:00:00Z"), "2026-12-28");
  assert.match(await gate({}, { ...gateArgs, now: Date.parse("2026-12-28") }), /previous UTC week/);
});

test("an older generated PR blocks the week before looking up the branch", async () => {
  const github = availableRepository({ openGenerated: async () => reviewerPull, reference: () => assert.fail() });
  assert.match(await gate(github, { ...gateArgs, readIndex: () => assert.fail() }), /pull\/9/);
});

test("a renamed published article still uses the same week and an orphan is reported", async () => {
  const published = [{ ...index[0], title: "Edited title", slug: "new-slug", generatedWeek: week }];
  assert.match(await gate(availableRepository(), { ...gateArgs, readIndex: async () => published }), /already has an article/);
  const orphan = availableRepository({ reference: async (ref) => ref === "main" ? baseSha : sha });
  assert.match(await gate(orphan, gateArgs), /manual recovery/);
  const closed = availableRepository({ weeklyPull: async () => reviewerPull });
  assert.match(await gate(closed, gateArgs), /already had/);
  assert.equal(await gate(availableRepository(), gateArgs), undefined);
});

test("rejects exact and editorial duplicates but accepts a distinct question with shared tags", async () => {
  const exact = { ...topic, title: "HTML CAN DO THAT!", slug: "first" };
  const similar = { ...topic, title: "Native HTML dialogs", slug: "second" };
  const calls = [];
  const ask = async (_, prompt) => {
    calls.push(prompt);
    return calls.length === 1 ? { candidates: [exact, similar, topic] } : { duplicates: { 1: true, 2: false } };
  };
  const selected = await selectTopic(ask, editorial, index, () => 0);
  assert.deepEqual(selected.topic, topic);
  assert.deepEqual(calls[1].published, [{ title: index[0].title, tags: ["html"] }]);
  assert.deepEqual(calls[1].candidates.map(({ slug }) => slug), ["second", topic.slug]);
});

test("exhausts candidates after two rounds and rejects malformed model objects", async () => {
  let calls = 0;
  const ask = async () => {
    calls++;
    return { candidates: Array.from({ length: 3 }, () => ({ ...topic, slug: "existing" })) };
  };
  assert.match((await selectTopic(ask, editorial, index, () => 0)).reason, /Rejected 6/);
  assert.equal(calls, 2);
  await assert.rejects(selectTopic(async () => ({}), editorial, index), /invalid topic/);
  await assert.rejects(draftArticle(async () => ({ description: article.description }), topic, { week, date: "2026-12-23", index }), /invalid article/);
});

test("keeps a usable topic when other proposed candidates are malformed", async () => {
  const selected = await selectTopic(async () => ({ candidates: [{ title: "Incomplete" }, topic] }), editorial, [], () => 0);
  assert.deepEqual(selected.topic, topic);
});

test("retries an unusable topic list once and accepts one corrected candidate", async () => {
  const prompts = [];
  const selected = await selectTopic(async (_, prompt) => {
    prompts.push(prompt);
    return prompts.length === 1 ? { candidates: [{ title: "Incomplete" }] } : { candidates: [topic] };
  }, editorial, [], () => 0);
  assert.deepEqual(selected.topic, topic);
  assert.equal(prompts.length, 2);
  assert.match(prompts[1].correction, /0 of 1 candidates/);
});

test("retries an incomplete duplicate assessment and uses verdicts by candidate ID", async () => {
  const similar = { ...topic, title: "Native HTML dialogs", slug: "native-html-dialogs" };
  const distinct = { ...topic, title: "Build a dialog settings panel", slug: "dialog-settings-panel" };
  const answers = [
    { candidates: [similar, distinct, topic] },
    { duplicates: [true] },
    { duplicates: { 3: true, 2: false, 1: true } },
  ];
  const prompts = [];
  const selected = await selectTopic(async (_, prompt) => {
    prompts.push(prompt);
    return answers.shift();
  }, editorial, index, () => 0);
  assert.equal(selected.topic.slug, distinct.slug);
  assert.deepEqual(prompts[1].candidates.map(({ id }) => id), ["1", "2", "3"]);
  assert.match(prompts[2].correction, /every candidate ID/);
  assert.equal(answers.length, 0);
});

test("NVIDIA client bounds rate-limit retries and rejects truncated or invalid JSON", async () => {
  let calls = 0;
  const ask = nvidiaClient("fixture-key", "fixture-model", async (url, options) => {
    assert.equal(url, "https://integrate.api.nvidia.com/v1/chat/completions");
    assert.equal(options.headers.Authorization, "Bearer fixture-key");
    assert.equal(JSON.parse(options.body).model, "fixture-model");
    calls++;
    return new Response("", { status: 429 });
  }, async () => {});
  await assert.rejects(ask("system", "prompt", 100), /429/);
  assert.equal(calls, 2);
  for (const [reason, content, error] of [["length", "{}", /incomplete/], ["stop", "bad", /valid JSON/]]) {
    const invalid = nvidiaClient("fixture-key", "fixture-model", async () => Response.json({
      choices: [{ finish_reason: reason, message: { content } }],
    }));
    await assert.rejects(invalid("system", "prompt", 100), error);
  }
});

test("Lightning returns final JSON within the budget when thinking is disabled", async () => {
  const ask = nvidiaClient("fixture-key", "nvidia/nemotron-3.5-lightning-30b-a3b", async (_, options) => {
    const request = JSON.parse(options.body);
    const directAnswer = request.chat_template_kwargs?.enable_thinking === false;
    return Response.json({
      choices: [{
        finish_reason: directAnswer ? "stop" : "length",
        message: { content: directAnswer ? '{"ok":true}' : null },
      }],
    });
  });
  assert.deepEqual(await ask("Return JSON.", "Acknowledge this request.", 256), { ok: true });
});

test("reads an article as Markdown without JSON-escaping code or line breaks", async () => {
  const description = "Test keyboard focus in a native dialog.";
  const body = `${article.body}\n\n\`\`\`js\nconsole.log("dialog focus");\n\`\`\``;
  const content = `Description: ${description}\n\n${body}`;
  const ask = nvidiaClient("fixture-key", "fixture-model", async () => Response.json({
    choices: [{ finish_reason: "stop", message: { content } }],
  }));
  assert.equal(await draftArticle(ask, topic, { week, date: "2026-12-23", index }), makeMarkdown(topic, { description, body }, week, "2026-12-23"));
});

test("retries a valid response envelope when the Markdown fails article validation", async () => {
  const attempts = [];
  const result = await draftArticle(async (_, prompt) => {
    attempts.push(prompt);
    const body = attempts.length === 1 ? "## Open the dialog\n\nA very short draft." : article.body;
    return `Description: ${article.description}\n\n${body}`;
  }, topic, { week, date: "2026-12-23", index });
  assert.equal(result, markdown);
  assert.equal(attempts.length, 2);
  assert.match(attempts[1].correction, /found 1 H2 section\(s\) and 4 prose words/);
});

test("validates rendered Markdown and composes the review from the saved article", async () => {
  const validated = validateArticle(markdown, path, week, index);
  const review = reviewBody(validated, path);
  assert.match(review, /Open the dialog/);
  assert.ok(review.includes(article.description));
  assert.ok(review.includes(path));
  assert.ok(review.includes("/blogs/existing"));
  assert.throws(() => validateArticle(markdown, "app/blogs/../frontend-draft.md", week, index));
  const longDescription = `${article.description} Includes a checklist for checking focus on dismissal.`;
  assert.equal(validateArticle(markdown.replace(article.description, longDescription), path, week, index).description, longDescription);
  assert.throws(() => validateArticle(markdown.replace(article.description, " "), path, week, index), /description/);
  assert.throws(() => validateArticle(markdown.replace("/blogs/existing", "/blogs/missing"), path, week, index), /blog route/);
  assert.throws(() => validateArticle(markdown.replace("/blogs/existing", "javascript:alert(1)"), path, week, index), /HTTPS links/);
  assert.throws(() => validateArticle(markdown.replace(week, "2026-12-28"), path, week, index), /marker/);
});

test("validates a PR that renames the proposed file and catches removal of the marker", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "blog-pr-test-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  git("init", "-q");
  git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.com", "-c", "commit.gpgsign=false", "commit", "--allow-empty", "-qm", "Base");
  const base = git("rev-parse", "HEAD");
  await mkdir(join(cwd, "app/blogs"), { recursive: true });
  const renamed = "app/blogs/edited-title.md";
  const edited = markdown.replace(topic.title, "An edited review title").replace("[Related article](/blogs/existing).", "");
  const commit = async (body) => {
    await writeFile(join(cwd, renamed), body);
    git("add", renamed);
    git("-c", "user.name=Fixture", "-c", "user.email=fixture@example.com", "-c", "commit.gpgsign=false", "commit", "-qm", "Draft");
    return git("rev-parse", "HEAD");
  };
  const command = fileURLToPath(new URL("./run.mjs", import.meta.url));
  const check = (head) => execFileSync(process.execPath, [command, "validate-pr"], {
    cwd,
    env: { ...process.env, GITHUB_STEP_SUMMARY: "", PR_HEAD_REF: branch, PR_BASE_SHA: base, PR_HEAD_SHA: head },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  assert.equal(check(await commit(edited)), "");
  const withoutMarker = await commit(edited.replace(/^generatedWeek:.*\n/m, ""));
  assert.throws(() => check(withoutMarker), (error) => error.status === 1 && /marker/.test(error.stderr));
});

test("creates exactly one commit and uses a create-only reference request", async () => {
  const requests = [];
  const responses = [{ tree: { sha: "tree" } }, { sha: "new-tree" }, { sha }, { ref: `refs/heads/${branch}` }];
  const api = githubClient("example/portfolio", "fixture", async (url, options) => {
    requests.push([new URL(url).pathname, options.method, options.body && JSON.parse(options.body)]);
    return Response.json(responses.shift());
  });
  assert.equal(await api.savePost(baseSha, branch, path, markdown), sha);
  assert.deepEqual(requests.map(([url, method]) => [url.split("/git/")[1], method]), [
    [`commits/${baseSha}`, "GET"], ["trees", "POST"], ["commits", "POST"], ["refs", "POST"],
  ]);
  assert.deepEqual(requests[1][2].tree, [{ path, mode: "100644", type: "blob", content: markdown }]);
  assert.deepEqual(requests[2][2].parents, [baseSha]);
  assert.deepEqual(requests[3][2], { ref: `refs/heads/${branch}`, sha });
});

test("opens one PR, leaves a failed handoff for manual recovery, and detects a lost response", async () => {
  const createPull = async (input) => {
    assert.deepEqual(input, { base: "main", head: branch, title: topic.title, body: "Review the draft" });
    return reviewerPull;
  };
  const github = availableRepository({ reference: async () => sha, createPull });
  assert.deepEqual(await openReview(github, reviewArgs), { pull: reviewerPull });
  github.createPull = async () => { throw new Error("PR creation failed"); };
  await assert.rejects(openReview(github, reviewArgs), /PR creation failed/);
  github.weeklyPull = async (_, state) => state === "open" ? reviewerPull : undefined;
  assert.deepEqual(await openReview(github, reviewArgs), { pull: reviewerPull, existing: true });
  github.openGenerated = async () => reviewerPull;
  github.createPull = () => assert.fail("A second PR must never be created");
  assert.deepEqual(await openReview(github, reviewArgs), { pull: reviewerPull, existing: true });
});
