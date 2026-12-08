import { access, cp, rm, copyFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const client = fileURLToPath(new URL("../build/client/", import.meta.url));
const stage = fileURLToPath(new URL("../build/pages/", import.meta.url));

try {
  await Promise.all(["index.html", "blogs/index.html", "_root.data", "blogs.data", "robots.txt", "sitemap.xml"]
    .map((file) => access(join(client, file))));
} catch (error) {
  throw new Error("Root Pages build is incomplete. Run pnpm build before staging.", { cause: error });
}

await rm(stage, { recursive: true, force: true });
await cp(client, stage, {
  recursive: true,
  filter: (source) => basename(source) !== ".vite",
});
await copyFile(new URL("../404.html", import.meta.url), join(stage, "404.html"));
console.log("Staged build/pages at the domain root");
