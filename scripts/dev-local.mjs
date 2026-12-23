// `npm run dev:local`: the site without the admin. A stand-in on this machine serves the committed
// content snapshot (or CONTENT_FILE) and the files in public/media under the hashed names it uses.
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join } from "node:path";

const contentFile = process.env.CONTENT_FILE || "src/data/content.snapshot.json";
const types = { ".webp": "image/webp", ".mp4": "video/mp4", ".pdf": "application/pdf" };
const files = new Map(
  readdirSync("public/media").map((name) => {
    const path = join("public/media", name);
    const hash = createHash("sha256").update(readFileSync(path)).digest("hex");
    return [`/media/${hash}${extname(name)}`, path];
  })
);

const server = createServer((request, response) => {
  if (request.url === "/content") {
    response.writeHead(200, { "content-type": "application/json" });
    return response.end(readFileSync(contentFile));
  }
  const asked = request.url.split("?")[0];
  // The repository holds one résumé, not the admin's uploaded copy of it.
  const path = asked.endsWith(".pdf") ? "public/c.pdf" : files.get(asked);
  if (!path) return response.writeHead(404).end();
  const { size } = statSync(path);
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? "");
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (start > end) return response.writeHead(416).end();
  response.writeHead(range ? 206 : 200, {
    "content-type": types[extname(path)],
    "content-length": end - start + 1,
    "accept-ranges": "bytes",
    ...(range && { "content-range": `bytes ${start}-${end}/${size}` }),
  });
  createReadStream(path, { start, end }).pipe(response);
});

server.listen(0, "127.0.0.1", () => {
  const content = `http://localhost:${server.address().port}`;
  const next = spawn("next", ["dev"], {
    stdio: "inherit",
    env: {
      ...process.env,
      SITE_URL: `http://localhost:${process.env.PORT || 3000}`,
      CONTENT_API_URL: `${content}/content`,
      MEDIA_BASE_URL: `${content}/media`,
      REVALIDATE_SECRET: "local-only",
      LOCAL_MEDIA: "true",
    },
  });
  next.on("exit", (code) => process.exit(code ?? 0));
});
