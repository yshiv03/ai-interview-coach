// AI Interview Coach backend.
// Serves the static app and one AI endpoint, POST /api/ai, which calls the Anthropic API
// with the server's own key. The browser never sees the key.
// No dependencies: Node 18+ built-ins only.

const http = require("http");
const fs = require("fs");
const path = require("path");
const Prompts = require("./js/prompts.js");

loadEnv(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT) || 3000;
const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODELS = {
  quick: process.env.MODEL_QUICK || "claude-haiku-5-5",
  default: process.env.MODEL_DEFAULT || "claude-sonnet-5-5"
};
const RATE = { windowMs: 10 * 60 * 1000, max: Number(process.env.RATE_LIMIT) || 40 };
const ROOT = __dirname;
const STATIC = new Set(["/index.html", "/styles.css", "/js/app.js", "/js/data.js", "/js/prompts.js", "/js/core.js"]);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8" };

// Minimal .env loader so `npm start` works without extra packages.
function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

// Per-IP rate limit, in memory. Enough for a pilot; a real deployment would use a shared store.
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < RATE.windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > RATE.max;
}

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

function readBody(req, limit = 32 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0, chunks = [];
    req.on("data", c => {
      size += c.length;
      if (size > limit) { reject({ status: 413, code: "too_large", message: "Request too large." }); req.destroy(); }
      else chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

// Pull the first JSON object out of a model reply, even if it added text around it.
function parseJson(text) {
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("No JSON in model reply");
  return JSON.parse(text.slice(start, end + 1));
}

async function callClaude(prompt, tier) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": API_KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: MODELS[tier] || MODELS.default, max_tokens: 800, messages: [{ role: "user", content: prompt }] })
  });
  if (r.status === 429) throw { status: 429, code: "rate_limited", message: "The AI is busy. Wait a minute and try again." };
  if (!r.ok) throw { status: 502, code: "upstream_error", message: "The AI service returned an error." };
  const data = await r.json();
  return (data.content || []).filter(b => b.type === "text").map(b => b.text).join("").trim();
}

async function handleAi(req, res) {
  const ip = req.socket.remoteAddress || "unknown";
  if (rateLimited(ip)) return send(res, 429, { code: "rate_limited", message: "Too many requests right now. Wait a few minutes and try again." });
  if (!API_KEY) return send(res, 503, { code: "not_configured", message: "The server has no ANTHROPIC_API_KEY. See README." });

  let body;
  try { body = JSON.parse(await readBody(req)); }
  catch (e) { return send(res, e.status || 400, { code: e.code || "bad_request", message: e.message || "Invalid JSON." }); }

  const { kind, params } = body || {};
  const spec = Prompts.SPEC[kind];
  if (!spec || typeof params !== "object" || params === null) return send(res, 400, { code: "bad_request", message: "Unknown request type." });

  try {
    const text = await callClaude(Prompts[kind](params), spec.tier);
    if (spec.json) return send(res, 200, { json: parseJson(text) });
    return send(res, 200, { text });
  } catch (e) {
    if (!e.status) console.error(e);
    return send(res, e.status || 500, { code: e.code || "server_error", message: e.message || "Something went wrong." });
  }
}

function serveStatic(req, res) {
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname === "/" ? "/index.html" : url.pathname;
  if (!STATIC.has(p)) { res.writeHead(404); return res.end("Not found"); }
  fs.readFile(path.join(ROOT, p), (err, data) => {
    if (err) { res.writeHead(500); return res.end("Error"); }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/ai") return handleAi(req, res);
  if (req.method === "GET") return serveStatic(req, res);
  res.writeHead(405); res.end();
});

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`AI Interview Coach running at http://localhost:${PORT}`);
    if (!API_KEY) console.log("Note: ANTHROPIC_API_KEY is not set, so AI features will return an error. See README.");
  });
}

module.exports = { server, parseJson, rateLimited };
