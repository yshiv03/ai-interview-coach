// AI Interview Coach app logic: roadmap, practice, feedback, readiness, streak, voice.
{
const { DRAFT, COMPANIES, ROLES, BANK } = window;
const $ = id => document.getElementById(id);
const st = { company:"IBM", role:"SWE intern", date:"", jd:"", round:null, bank:"technical", item:null, items:[], used:{technical:[],data:[],ml:[],product:[],behavioral:[]}, history:[], ready:{}, log:{done:[]} };
const cap = n => (window.claude && window.claude.use) ? window.claude.use(n).catch(() => null) : Promise.resolve(null);
let sample = null, dict = null, tts = null, micTarget = null;
const sampleReady = cap("sample").then(x => (sample = x));
cap("dictation").then(d => { dict = d; if (!d) return; $("mic1").hidden = false; $("mic2").hidden = false;
  d.onFinal(({text}) => { if (micTarget && text) { const t = $(micTarget); t.value = (t.value ? t.value.trimEnd() + " " : "") + text; } });
  d.onState(({state}) => { const on = state === "listening"; ["mic1","mic2"].forEach(id => { const b = $(id); const mine = micTarget === (id === "mic1" ? "answer" : "answer2"); b.textContent = on && mine ? "Stop" : (id === "mic1" ? "Speak answer" : "Speak reply"); }); if (!on) micTarget = null; });
});
cap("tts").then(t => { tts = t; if (t) { $("speakQ").hidden = false; $("speakF").hidden = false; } });
function mic(target){ if (!dict) return; if (micTarget) { dict.stop().catch(() => {}); return; } micTarget = target; dict.start().catch(e => { micTarget = null; if (e && e.code === "not_granted") { $("mic1").hidden = true; $("mic2").hidden = true; } }); }
function say(text){ if (tts && text) tts.speak(text).catch(e => { if (e && e.code === "not_granted") { $("speakQ").hidden = true; $("speakF").hidden = true; } }); }

const store = {
  get(k){ try { return JSON.parse(localStorage.getItem(k) || "null"); } catch(e) { return null; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) {} }
};
const key = () => "aic:" + st.company + "|" + st.role + "|" + st.date;
const today = () => new Date().toISOString().slice(0,10);

$("company").innerHTML = Object.keys(COMPANIES).map(c => `<option>${c}</option>`).join("");
$("role").innerHTML = Object.keys(ROLES).map(r => `<option>${r}</option>`).join("");
const d0 = new Date(); d0.setDate(d0.getDate() + 21); $("date").value = d0.toISOString().slice(0,10);

function daysUntil(v){ const t = new Date(v + "T09:00:00"); const n = new Date(); n.setHours(0,0,0,0); return Math.round((t - n) / 86400000); }
function show(id){ $(id).hidden = false; $(id).scrollIntoView({behavior:"smooth", block:"start"}); }
const esc = x => String(x).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);

function buildRoadmap(){
  st.company = $("company").value; st.role = $("role").value; st.date = $("date").value; st.jd = $("jd").value.trim();
  $("jdBtn").hidden = !st.jd;
  const n = daysUntil(st.date);
  if (!st.date || n < 1) { $("days").textContent = "–"; $("daysText").textContent = "Pick a date in the future."; $("plan").innerHTML = ""; $("readyBar").innerHTML = ""; $("today").innerHTML = ""; show("s2"); return; }
  const saved = store.get(key()) || {};
  st.ready = saved.ready || {}; st.log = saved.log || {start:today(), done:[]};
  if (!st.log.start) st.log.start = today();
  const rounds = COMPANIES[st.company].rounds, generic = COMPANIES[st.company].generic;
  $("days").textContent = n;
  $("daysText").textContent = (n === 1 ? "day" : "days") + " until your " + (generic ? "" : st.company + " ") + st.role + " interview";
  const learn = Math.max(1, Math.round(n * 0.1)), mock = Math.max(1, Math.round(n * 0.15));
  const per = Math.max(1, Math.floor((n - learn - mock) / rounds.length));
  const items = [{from:1, to:Math.min(n, learn), title:"Learn the process", sub:(generic ? "Map the " : "Map " + st.company + "'s ") + rounds.length + " rounds and what each one tests.", r:null}];
  let day = learn + 1;
  rounds.forEach((r, i) => {
    const to = Math.min(n, i === rounds.length - 1 ? n - mock : day + per - 1);
    if (day <= n) items.push({from:day, to:Math.max(day, to), title:r.type, sub:r.kind === "technical" ? ({technical:"Data structures, complexity, explaining tradeoffs out loud.", data:"Statistics, experiments and SQL-style reasoning, out loud.", ml:"ML fundamentals: overfitting, metrics, training and evaluation.", product:"Product sense: users, problems, prioritization and metrics."})[ROLES[st.role].tech] : "STAR stories with clear, measurable results.", r});
    day = to + 1;
  });
  if (day <= n) items.push({from:day, to:n, title:"Full mock rounds", sub:"Mixed timed practice, then retry your weakest criteria.", r:{type:"Mixed mock round", kind:"technical"}});
  st.items = items;
  renderPlan();
  $("structNote").textContent = generic ? "General structure that fits most internship processes. Pick a specific company for its own rounds." : st.company + DRAFT;
  show("s2");
}

function badge(type){
  const r = st.ready[type];
  if (!r) return `<span class="badge new">Not started</span>`;
  return r.ready ? `<span class="badge ok">Ready</span>` : `<span class="badge no">Not ready · ${r.tries} ${r.tries === 1 ? "try" : "tries"}</span>`;
}
function streak(){
  const set = new Set(st.log.done || []); let c = 0; const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  while (set.has(d.toISOString().slice(0,10))) { c++; d.setDate(d.getDate() - 1); }
  return c;
}
function renderPlan(){
  const items = st.items, practice = items.filter(it => it.r);
  const done = practice.filter(it => st.ready[it.r.type] && st.ready[it.r.type].ready).length;
  $("readyBar").innerHTML = `<span>${done} of ${practice.length} rounds ready</span><span class="meter" aria-hidden="true"><i style="width:${practice.length ? Math.round(100 * done / practice.length) : 0}%"></i></span>`;
  const dayNum = Math.max(1, Math.round((new Date(today()) - new Date(st.log.start)) / 86400000) + 1);
  const cur = items.find(it => dayNum >= it.from && dayNum <= it.to) || items[items.length - 1];
  const checked = (st.log.done || []).includes(today());
  $("today").innerHTML = `<input type="checkbox" id="todayChk" ${checked ? "checked" : ""} aria-label="Mark today's practice done"><span><b>Today (day ${dayNum}):</b> ${esc(cur.title)}. ${esc(cur.sub)}</span><span class="streak">${streak()}-day streak</span>`;
  $("todayChk").addEventListener("change", e => { const d = new Set(st.log.done || []); e.target.checked ? d.add(today()) : d.delete(today()); st.log.done = [...d]; save(); renderPlan(); });
  $("plan").innerHTML = items.map((it, i) => `<li><span class="when">${it.from === it.to ? "Day " + it.from : "Days " + it.from + "–" + it.to}</span><span class="what"><b>${esc(it.title)}${it.r ? badge(it.r.type) : ""}</b><small>${esc(it.sub)}</small></span>${it.r ? `<button type="button" class="ghost" data-i="${i}">Practice</button>` : "<span></span>"}</li>`).join("");
  $("plan").querySelectorAll("button[data-i]").forEach(b => b.addEventListener("click", () => startRound(items[+b.dataset.i].r)));
}
function save(){ store.set(key(), {ready:st.ready, log:st.log}); }

function pick(kind){
  const list = BANK[kind]; let pool = list.map((x, i) => i).filter(i => !st.used[kind].includes(i));
  if (!pool.length) { st.used[kind] = []; pool = list.map((x, i) => i); }
  const i = pool[Math.floor(Math.random() * pool.length)]; st.used[kind].push(i); return list[i];
}

let timerId = null;
function startTimer(){
  clearInterval(timerId); let left = 120; const t = $("timer"); t.classList.remove("late");
  const tick = () => { const m = Math.floor(Math.abs(left) / 60), s = String(Math.abs(left) % 60).padStart(2, "0");
    t.textContent = left >= 0 ? m + ":" + s : "+" + m + ":" + s + " over"; if (left < 0) t.classList.add("late"); left--; };
  tick(); timerId = setInterval(tick, 1000);
}

function startRound(r, item){
  st.round = r; st.bank = r.kind === "technical" ? ROLES[st.role].tech : "behavioral";
  st.item = item || pick(st.bank);
  $("roundName").textContent = (COMPANIES[st.company].generic ? "" : st.company + " · ") + r.type + (r.kind === "technical" && st.bank !== "technical" ? " (" + ROLES[st.role].label + ")" : "");
  $("question").textContent = st.item.q;
  $("answer").value = ""; $("answer2").value = ""; $("followWrap").hidden = true; $("err3").textContent = "";
  $("submitBtn").disabled = false; $("s4").hidden = true;
  show("s3"); startTimer(); $("answer").focus({preventScroll:true});
}

async function ask(prompt, json){
  await sampleReady;
  if (!sample) throw {code:"unavailable", message:"The AI interviewer runs when this page is opened in Claude."};
  if (json) return await sample.json(prompt, {modelTier:"default", cache:false});
  const r = await sample(prompt, {modelTier:"quick", cache:false}); return r.text.trim();
}
function errMsg(e){ return e && e.code === "rate_limited" ? "Too many requests right now. Wait a minute and try again." : (e && e.message) || "Something went wrong. Try again."; }
const jdCtx = () => st.jd ? `\nThe candidate's job description (use it to make the question realistic):\n"""${st.jd.slice(0, 3000)}"""` : "";

async function newQuestion(btn, prompt, makeItem){
  const label = btn.textContent; btn.disabled = true; btn.textContent = "Writing a question…"; $("err3").textContent = "";
  try { const q = await ask(prompt); startRound(st.round, makeItem(q.replace(/^["']|["']$/g, ""))); }
  catch(e) { $("err3").textContent = errMsg(e); show("s3"); }
  btn.disabled = false; btn.textContent = label;
}

async function submitAnswer(){
  const a = $("answer").value.trim();
  if (a.length < 15) { $("err3").textContent = "Write or say a full answer first (a few sentences)."; return; }
  clearInterval(timerId);
  $("err3").textContent = ""; $("submitBtn").disabled = true; $("submitBtn").textContent = "Interviewer is thinking…";
  try {
    const q = await ask(`You are a realistic ${st.company === "Other company" ? "" : st.company + " "}interviewer running a ${st.round.type} for a ${st.role} candidate (a college student).${jdCtx()}
Question asked: "${st.item.q}"
Candidate's answer: """${a}"""
Ask exactly ONE short follow-up question (max 30 words) that probes the vaguest, weakest or most interesting part of their answer, the way a real interviewer would. Return only the question, no preamble.`);
    $("followQ").textContent = q; $("followWrap").hidden = false; $("answer2").focus();
  } catch(e) { $("err3").textContent = errMsg(e); $("submitBtn").disabled = false; }
  $("submitBtn").textContent = "Submit answer";
}

async function getFeedback(){
  const a1 = $("answer").value.trim(), fq = $("followQ").textContent, a2 = $("answer2").value.trim();
  if (a2.length < 5) { $("err3").textContent = "Reply to the follow-up first."; return; }
  $("err3").textContent = ""; $("feedbackBtn").disabled = true; $("feedbackBtn").textContent = "Checking your answer…";
  const tech = st.bank !== "behavioral", prod = st.bank === "product", hasKey = Array.isArray(st.item.key) && st.item.key.length;
  const keyList = hasKey ? st.item.key.map(k => "- " + k).join("\n") : "";
  const rubric = !tech ? `This is a BEHAVIORAL question. Use correctness 0-4 for STAR completeness (Situation, Task, Action, Result with a concrete outcome). List missing STAR parts in "missed".`
    : !hasKey ? `This is a ${prod ? "PRODUCT SENSE" : "TECHNICAL"} question written from the candidate's job description. There is NO reviewed answer key yet: grade correctness from well-established knowledge, list gaps in "missed", and set confidence to "low".`
    : prod ? `This is a PRODUCT SENSE question. There is no single right answer: grade CORRECTNESS 0-4 as how well the answer covers this reviewed framework:\n${keyList}\nList framework steps the candidate skipped or handled weakly in "missed".`
    : `This is a TECHNICAL question. Grade CORRECTNESS strictly against this reviewed answer key, not against your own opinion:\n${keyList}\ncorrectness 0-4 = how many key points are covered correctly, minus anything stated that is factually wrong. List key points the candidate missed or got wrong in "missed", worded like the key.`;
  try {
    const f = await ask(`You grade mock interview answers for college students. Be honest and specific; never inflate scores.
Company: ${st.company}. Round: ${st.round.type}. Role: ${st.role}.
Question: "${st.item.q}"
Answer: """${a1}"""
Follow-up: "${fq}"
Reply: """${a2}"""
${rubric}
Return JSON only, with this shape:
{"correctness":0-4,"correctness_note":"one sentence","clarity":0-4,"clarity_note":"one sentence","reasoning":0-4,"reasoning_note":"one sentence","missed":["..."],"quote":"a short exact quote from their answer that most needs work","one_fix":"the single most useful change, one sentence","confidence":"high or low (low if you cannot verify correctness against the key)"}`, true);
    renderFeedback(f, tech, prod, tech && !hasKey);
  } catch(e) { $("err3").textContent = errMsg(e); }
  $("feedbackBtn").disabled = false; $("feedbackBtn").textContent = "Get feedback";
}

function clamp4(x){ x = Math.round(Number(x)); return isFinite(x) ? Math.max(0, Math.min(4, x)) : 0; }
function el(tag, cls, text){ const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

function renderFeedback(f, tech, prod, noKey){
  const c = clamp4(f.correctness), cl = clamp4(f.clarity), rs = clamp4(f.reasoning);
  const crit = $("crit"); crit.replaceChildren();
  [[prod ? "Framework coverage" : tech ? (noKey ? "Correctness" : "Correctness (vs answer key)") : "STAR completeness", c, f.correctness_note],["Clarity", cl, f.clarity_note],["Reasoning", rs, f.reasoning_note]].forEach(([n, s, note]) => {
    const row = el("div", "crit"); row.append(el("span", null, n), el("span", "s" + (s < 3 ? " low" : ""), s + " / 4"), el("small", null, String(note || ""))); crit.append(row);
  });
  const mw = $("missWrap"); mw.replaceChildren();
  st.missed = Array.isArray(f.missed) ? f.missed.filter(Boolean).map(String).slice(0, 5) : [];
  if (st.missed.length) { mw.append(el("p", null, prod ? "Framework steps to strengthen:" : tech ? (noKey ? "Gaps:" : "Missed from the answer key:") : "Missing:")); const ul = el("ul", "miss"); st.missed.forEach(m => ul.append(el("li", null, m))); mw.append(ul); }
  if (f.quote) { const b = el("div", "bubble"); b.append(el("small", null, "Work on this line"), el("span", null, "“" + String(f.quote) + "”")); mw.append(b); }
  // Correctness first: a confident but wrong answer can never be marked ready, whatever its clarity.
  const ready = c >= 3 && cl >= 3 && rs >= 3;
  $("status").replaceChildren(el("div", "status " + (ready ? "yes" : "no"), ready ? "Status: ready for this round" : "Status: not ready yet. " + String(f.one_fix || "")));
  $("flag").replaceChildren();
  if (noKey) $("flag").append(el("div", "flag", "Flagged for human review: this question came from your job description and has no reviewed answer key yet, so a reviewer will check the grading."));
  else if (String(f.confidence).toLowerCase() === "low") $("flag").append(el("div", "flag", "Flagged for human review: the AI couldn't fully verify this answer against the key, so a reviewer will check it."));
  const t = st.round.type, r = st.ready[t] || {tries:0, ready:false};
  r.tries++; r.ready = r.ready || ready; st.ready[t] = r;
  const d = new Set(st.log.done || []); d.add(today()); st.log.done = [...d]; save(); renderPlan();
  st.history.push({round:t, total:c + cl + rs});
  const same = st.history.filter(h => h.round === t);
  $("hist").textContent = same.length > 1 ? `Your ${t} scores so far: ${same.map(h => h.total + "/12").join(" → ")}` : "Retry a comparable question to see which criteria move.";
  $("weakBtn").hidden = !st.missed.length;
  show("s4");
}

$("buildBtn").addEventListener("click", buildRoadmap);
$("targetForm").addEventListener("submit", e => { e.preventDefault(); buildRoadmap(); });
$("submitBtn").addEventListener("click", submitAnswer);
$("skipBtn").addEventListener("click", () => startRound(st.round));
$("feedbackBtn").addEventListener("click", getFeedback);
$("retryBtn").addEventListener("click", () => startRound(st.round));
$("backBtn").addEventListener("click", () => show("s2"));
$("mic1").addEventListener("click", () => mic("answer"));
$("mic2").addEventListener("click", () => mic("answer2"));
$("speakQ").addEventListener("click", () => say($("question").textContent));
$("speakF").addEventListener("click", () => say($("followQ").textContent));
$("jdBtn").addEventListener("click", () => {
  const tech = st.round.kind === "technical";
  newQuestion($("jdBtn"), `Write ONE realistic ${tech ? ROLES[st.role].label : "behavioral"} interview question for a ${st.role} candidate, based on this job description. Return only the question.\n"""${st.jd.slice(0, 3000)}"""`, q => ({q, key:null}));
});
$("weakBtn").addEventListener("click", () => {
  const tech = st.bank !== "behavioral", missed = st.missed.slice();
  newQuestion($("weakBtn"), `Write ONE new interview question (different wording from "${st.item.q}") that specifically tests these weak spots of a ${st.role} candidate: ${missed.join("; ")}. ${tech ? "It should be answerable by covering exactly those points." : "It should be a behavioral question that forces a complete STAR answer."} Return only the question.`,
    q => tech && Array.isArray(st.item.key) && st.item.key.length ? {q, key:missed} : {q});
});
}
