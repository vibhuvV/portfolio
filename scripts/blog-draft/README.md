# Weekly blog drafts

The **Weekly blog draft** workflow runs on Mondays at 09:17 UTC and supports manual runs from `main`. It opens a review PR from `generated/blog/<UTC Monday date>`. The draft branch and PR are public. Merging starts the existing **Build and deploy** workflow.

## Enable the workflow

1. Confirm that your NVIDIA account and endpoint permit this recurring editorial use and public publication of generated content. Check current pricing, entitlement, and rate limits. The [NVIDIA catalog](https://build.nvidia.com/nvidia/nemotron-3.5-lightning-30b-a3b) lists a hosted text model for evaluation. Set the repository Actions variable `NVIDIA_MODEL_ID` to the model ID your account can use under the appropriate terms.
2. Create a private GitHub App, grant it repository **Pull requests: Read and write**, and install it on this repository only. Use its client ID as the repository Actions variable `BLOG_PR_APP_CLIENT_ID`. The workflow uses an installation token to open the PR so the `pull_request` checks can start automatically.
3. Create the `blog-draft` Actions environment and restrict it to `main`. Add `NVIDIA_API_KEY` and the App private key `BLOG_PR_APP_PRIVATE_KEY` as environment secrets. Keep the draft automation out of any ruleset bypass list. The built-in Actions token needs permission to create refs under `generated/blog/`.
4. Set `BLOG_DRAFT_ENABLED` to `manual` for manual runs only, or `scheduled` to enable both triggers. Leave it unset to disable generation. Keep any imported n8n drafting workflow paused while using this workflow.
5. After **Validate portfolio** has run on a PR, configure it as a required check on `main` if your rules permit. Keep the `github-pages` deployment environment restricted to `main`.

The editorial brief lives in [`.github/blog-editorial.json`](../../.github/blog-editorial.json). The model receives titles and any available tags from published posts for duplicate screening. Treat the title and tag comparison as an editorial aid. Review the article’s examples, claims, and links before merging.

## Review and recovery

- The **Pull request checks** workflow uploads `pages-pr-preview`. Extract its contents to `build/pages/` and run `node scripts/preview-pages.mjs` to view that build locally. You can also check out the PR and run `pnpm build` followed by `pnpm preview:pages`.
- You can edit the title, date, or filename before merging. Keep the `generatedWeek` marker. The PR check uses it to prevent another draft for the same week after edits or a rename.
- If the branch was saved but no PR opened, use the compare link in the run summary to inspect the commit. Check that there is no other open generated PR before opening one manually from the saved branch. A fresh run for that week reports the branch for recovery. Only recover an older branch if you still want to review that draft.
- Closing a generated PR without merging skips that week once a PR existed. An open generated PR blocks new drafts across weeks. Missed weeks are not backfilled.
- To test with no credentials or network calls, run `pnpm test:blog-draft`. To verify GitHub App permissions and automatic checks with live credentials, use a Pages-disabled test repository or leave the resulting portfolio PR unmerged.
- To test live topic selection and drafting locally, run `pnpm blog:draft:local` from the repository root. Enter the NVIDIA key at the hidden prompt. The command reports each model request and saves validated Markdown to a temporary directory without contacting GitHub.
