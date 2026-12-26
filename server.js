const http = require("http");
const fs = require("fs");
const path = require("path");

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 6080);
const ROOT_DIR = __dirname;
const { proxyMigration, jsonError, githubTagFeed } = require("./migration-proxy.cjs");

const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(requestUrl.pathname);

  if (pathname === "/api/versions" && req.method === "GET") {
    const result = await githubTagFeed();
    res.writeHead(result.statusCode, result.headers);
    res.end(result.body);
    return;
  }

  if (pathname === "/api/migration" && req.method === "POST") {
    await handleMigrationProxy(req, res);
    return;
  }

  const safePath = resolveStaticPath(pathname);
  const resolvedPath = path.resolve(ROOT_DIR, `.${safePath}`);

  if (!resolvedPath.startsWith(ROOT_DIR)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Forbidden");
    return;
  }

  fs.readFile(resolvedPath, (error, data) => {
    if (error) {
      const statusCode = error.code === "ENOENT" ? 404 : 500;
      res.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(statusCode === 404 ? "Not Found" : "Internal Server Error");
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = CONTENT_TYPES[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": contentType, "Cache-Control": "no-store" });
    res.end(data);
  });
});

function resolveStaticPath(pathname) {
  if (pathname === "/" || pathname === "/ranking" || pathname.startsWith("/ranking/") && !path.extname(pathname)) {
    return "/index.html";
  }

  if (pathname.startsWith("/ranking/")) {
    const parts = pathname.split("/").filter(Boolean);
    const assetStart = parts.findIndex((part) =>
      ["app.js", "heatmap.js", "kingdom-blocks.js", "styles.css", "locales", "assets"].includes(part)
    );
    if (assetStart >= 0) {
      return `/${parts.slice(assetStart).join("/")}`;
    }
    return "/index.html";
  }

  return pathname;
}

async function handleMigrationProxy(req, res) {
  const controller = new AbortController();
  res.once("close", () => controller.abort());
  let result;
  try {
    result = await proxyMigration(await readJsonBody(req), undefined, controller.signal);
  } catch {
    result = jsonError(400, "Invalid request body");
  }
  if (res.destroyed) return;
  res.writeHead(result.statusCode, result.headers);
  res.end(result.body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";

    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });

    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

server.listen(PORT, HOST, () => {
  console.log(`Local server running at http://${HOST}:${PORT}`);
});
