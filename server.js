const http = require("http");
const fs = require("fs");
const path = require("path");
const { generateProductSEO } = require("./generator");

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, "public");

function detectActiveProvider(env = process.env) {
  if (env.GEMINI_API_KEY) return "gemini";
  if (env.OPENAI_API_KEY) return "openai";
  if (env.GROQ_API_KEY) return "groq";
  return "demo";
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        reject(new Error("Request body too large."));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON body."));
      }
    });
    req.on("error", reject);
  });
}

function createAppServer() {
  return http.createServer(async (req, res) => {
    const urlPath = (req.url || "/").split("?")[0];

    if (req.method === "GET" && urlPath === "/api/health") {
      return sendJson(res, 200, {
        status: "ok",
        provider: detectActiveProvider(),
      });
    }

    if (req.method === "POST" && urlPath === "/api/generate") {
      try {
        const body = await readJsonBody(req);
        if (!body.name || !String(body.name).trim()) {
          return sendJson(res, 400, { error: "Product name is required." });
        }
        const result = await generateProductSEO(body);
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, 500, { error: err.message });
      }
    }

    if (req.method === "GET" && (urlPath === "/" || urlPath === "/index.html")) {
      const filePath = path.join(PUBLIC_DIR, "index.html");
      fs.readFile(filePath, "utf8", (err, html) => {
        if (err) {
          res.writeHead(500, { "Content-Type": "text/plain" });
          return res.end("Failed to load UI.");
        }
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        return res.end(html);
      });
      return;
    }

    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not Found");
  });
}

if (require.main === module) {
  const server = createAppServer();
  server.listen(PORT, () => {
    console.log(`AI Product SEO Generator running at http://localhost:${PORT}`);
    console.log(`Active provider: ${detectActiveProvider()}`);
  });
}

module.exports = { createAppServer, detectActiveProvider };
