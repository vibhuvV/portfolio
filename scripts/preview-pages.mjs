import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(fileURLToPath(new URL("../build/pages/", import.meta.url)));
const types = new Map(Object.entries({
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".data": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
}));

function send(req, res, status, type, body) {
  res.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": type,
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(req.method === "HEAD" ? undefined : body);
}

export async function createPagesServer() {
  const notFound = await readFile(resolve(root, "404.html"));

  return createServer(async (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }

    let url;
    let pathname;
    try {
      url = new URL(req.url, "http://localhost");
      pathname = decodeURIComponent(url.pathname);
    } catch {
      send(req, res, 400, "text/plain", "Invalid URL");
      return;
    }

    let path = resolve(root, `.${pathname}`);
    if (path !== root && !path.startsWith(`${root}${sep}`)) {
      send(req, res, 404, "text/plain", "Not found");
      return;
    }

    try {
      if ((await stat(path)).isDirectory()) {
        if (!url.pathname.endsWith("/")) {
          res.writeHead(308, { Location: `${url.pathname}/${url.search}` }).end();
          return;
        }
        path = resolve(path, "index.html");
      }
      const type = pathname === "/__manifest"
        ? "application/json"
        : types.get(extname(path)) ?? "application/octet-stream";
      send(req, res, 200, type, await readFile(path));
    } catch (error) {
      if (["ENOENT", "ENOTDIR"].includes(error.code)) {
        send(req, res, 404, "text/html; charset=utf-8", notFound);
        return;
      }
      console.error(error);
      send(req, res, 500, "text/plain", "Could not serve this file");
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT ?? 4173);
  const server = await createPagesServer();
  server.listen(port, "127.0.0.1", () => {
    console.log(`Pages preview: http://127.0.0.1:${server.address().port}/`);
  });
}
