const test = require("node:test");
const assert = require("node:assert");
const http = require("node:http");

process.env.ANTHROPIC_API_KEY = "test-key";
const realFetch = global.fetch;
let lastPrompt = "";
// Fake Anthropic API: returns JSON for grading prompts, a question otherwise.
global.fetch = async (url, opt) => {
  const body = JSON.parse(opt.body);
  lastPrompt = body.messages[0].content;
  assert.strictEqual(opt.headers["x-api-key"], "test-key");
  const text = lastPrompt.includes("Return JSON only")
    ? 'Sure: {"correctness":2,"clarity":4,"reasoning":3,"missed":["Range queries"],"confidence":"high"}'
    : "What would change if the data were sorted?";
  return { ok: true, status: 200, json: async () => ({ content: [{ type: "text", text }] }) };
};
const { server, parseJson } = require("../server.js");

function request(path, method = "GET", data) {
  return new Promise((resolve, reject) => {
    const req = http.request({ port: server.address().port, path, method, headers: { "content-type": "application/json" } }, res => {
      let s = ""; res.on("data", c => (s += c)); res.on("end", () => resolve({ status: res.statusCode, body: s }));
    });
    req.on("error", reject);
    req.end(data ? JSON.stringify(data) : undefined);
  });
}

test.before(() => new Promise(r => server.listen(0, r)));
test.after(() => { server.close(); global.fetch = realFetch; });

test("serves the app but not server files", async () => {
  assert.strictEqual((await request("/")).status, 200);
  assert.strictEqual((await request("/js/core.js")).status, 200);
  assert.strictEqual((await request("/server.js")).status, 404);
  assert.strictEqual((await request("/.env")).status, 404);
});

test("follow-up returns a question", async () => {
  const r = await request("/api/ai", "POST", { kind: "followUp", params: { company: "IBM", roundType: "Technical interview", role: "SWE intern", question: "Q", answer: "A" } });
  assert.strictEqual(r.status, 200);
  assert.match(JSON.parse(r.body).text, /sorted/);
});

test("feedback grades against the reviewed key and returns parsed JSON", async () => {
  const r = await request("/api/ai", "POST", { kind: "feedback", params: { bank: "technical", key: ["Hash map O(1) average", "Sorted array supports range queries"], question: "Q", answer: "A", followUp: "F", reply: "R" } });
  assert.strictEqual(r.status, 200);
  assert.strictEqual(JSON.parse(r.body).json.correctness, 2);
  assert.match(lastPrompt, /Sorted array supports range queries/);
  assert.match(lastPrompt, /strictly against this reviewed answer key/);
});

test("rejects unknown request types and bad JSON", async () => {
  assert.strictEqual((await request("/api/ai", "POST", { kind: "anything", params: {} })).status, 400);
  const r = await new Promise(resolve => {
    const req = http.request({ port: server.address().port, path: "/api/ai", method: "POST" }, res => resolve(res.statusCode));
    req.end("{not json");
  });
  assert.strictEqual(r, 400);
});

test("long answers are cut before they reach the AI", async () => {
  await request("/api/ai", "POST", { kind: "followUp", params: { question: "Q", answer: "x".repeat(20000) } });
  assert.ok(lastPrompt.length < 6000);
});

test("parseJson finds the object inside extra text", () => {
  assert.deepStrictEqual(parseJson('Here: {"a":1} thanks'), { a: 1 });
  assert.throws(() => parseJson("no json"));
});
