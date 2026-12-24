import { BRANCH_PREFIX, publishedIndex, weekOf } from "./content.mjs";

class GitHubError extends Error {
  constructor(status, route) {
    super(`GitHub API returned HTTP ${status} for ${route.split("?", 1)[0]}.`);
    this.status = status;
  }
}

export function githubClient(repository, token, request = fetch) {
  if (!token || !/^[\w.-]+\/[\w.-]+$/.test(repository ?? "")) throw new Error("Missing GitHub repository credentials.");
  const root = `https://api.github.com/repos/${repository}`;
  const owner = repository.split("/")[0];
  async function api(route = "", body) {
    const response = await request(`${root}${route}`, {
      method: body === undefined ? "GET" : "POST",
      redirect: "error",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      signal: AbortSignal.timeout(20_000),
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (!response.ok) throw new GitHubError(response.status, route);
    return response.json();
  }
  async function reference(branch) {
    const path = branch.split("/").map(encodeURIComponent).join("/");
    try {
      return (await api(`/git/ref/heads/${path}`)).object.sha;
    } catch (error) {
      if (error.status === 404) return null;
      throw error;
    }
  }
  async function* pulls(filters) {
    for (let page = 1; ; page++) {
      const query = new URLSearchParams({ ...filters, per_page: "100", page: String(page) });
      const result = await api(`/pulls?${query}`);
      yield* result;
      if (result.length < 100) return;
    }
  }
  function isGenerated(pull) {
    return pull.head?.repo?.full_name?.toLowerCase() === repository.toLowerCase()
      && pull.head.ref?.startsWith(BRANCH_PREFIX);
  }
  async function openGenerated() {
    for await (const pull of pulls({ state: "open" })) {
      if (isGenerated(pull)) return pull;
    }
  }
  async function weeklyPull(branch, state, base) {
    const filters = { state, head: `${owner}:${branch}` };
    if (base) filters.base = base;
    for await (const pull of pulls(filters)) {
      if (isGenerated(pull) && pull.head.ref === branch) return pull;
    }
  }
  async function savePost(baseSha, branch, path, markdown) {
    const parent = await api(`/git/commits/${baseSha}`);
    const tree = await api("/git/trees", {
      base_tree: parent.tree.sha,
      tree: [{ path, mode: "100644", type: "blob", content: markdown }],
    });
    const commit = await api("/git/commits", {
      message: `Add generated blog draft for ${branch.slice(BRANCH_PREFIX.length)}`,
      tree: tree.sha,
      parents: [baseSha],
    });
    await api("/git/refs", { ref: `refs/heads/${branch}`, sha: commit.sha });
    return commit.sha;
  }
  async function readPost(sha, path) {
    const encoded = path.split("/").map(encodeURIComponent).join("/");
    const file = await api(`/contents/${encoded}?ref=${sha}`);
    if (file.type !== "file" || file.encoding !== "base64") throw new Error("Saved article could not be read.");
    return Buffer.from(file.content, "base64").toString("utf8");
  }
  return {
    info: () => api(),
    run: (runId) => api(`/actions/runs/${runId}`),
    reference, openGenerated, weeklyPull, savePost, readPost,
    createPull: (body) => api("/pulls", body),
  };
}

export function compareLink(repository, base, branch) {
  return `https://github.com/${repository}/compare/${encodeURIComponent(base)}...${encodeURIComponent(branch)}`;
}

export async function gate(github, { base, baseSha, week, readIndex = publishedIndex, now = Date.now() }) {
  if (week !== weekOf(now)) return "This run belongs to a previous UTC week. No backfill was attempted.";
  const { default_branch: currentBase } = await github.info();
  if (currentBase !== base) throw new Error("The default branch changed. Verify the workflow and GitHub Pages configuration.");
  const open = await github.openGenerated();
  if (open) return `An open generated draft already exists: [PR #${open.number}](${open.html_url}).`;
  if (await github.reference(base) !== baseSha) throw new Error("The default branch advanced. Start a fresh run to validate against its new tip.");
  const index = await readIndex();
  if (index.some((post) => post.generatedWeek === week)) return `The week of ${week} already has an article on ${base}.`;
  const branch = `${BRANCH_PREFIX}${week}`;
  const existing = await github.weeklyPull(branch, "closed");
  if (existing) return `The week of ${week} already had a generated draft: [PR #${existing.number}](${existing.html_url}).`;
  if (await github.reference(branch)) return "The weekly branch already exists without an open PR. Inspect it for manual recovery.";
}

export async function openReview(github, { base, week, branch, sha, title, body, now = Date.now() }) {
  if (week !== weekOf(now)) return { reason: "The saved draft belongs to a previous UTC week. Inspect the branch for manual recovery." };
  const { default_branch: currentBase } = await github.info();
  if (currentBase !== base) throw new Error("The default branch changed after saving the draft.");
  const open = await github.openGenerated();
  if (open) return { pull: open, existing: true };
  const closed = await github.weeklyPull(branch, "closed");
  if (closed) return { reason: `This week already had [PR #${closed.number}](${closed.html_url}).` };
  if (await github.reference(branch) !== sha) throw new Error("The draft branch changed after validation.");
  try {
    return { pull: await github.createPull({ title, body, head: branch, base }) };
  } catch (error) {
    const existing = await github.weeklyPull(branch, "open", base);
    if (existing) return { pull: existing, existing: true };
    throw error;
  }
}
