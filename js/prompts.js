// Prompt builders shared by the browser (Claude-hosted demo) and the Node server.
// Keeping them in one file means the demo and the backend ask the AI exactly the same thing.
(function (root) {
  const cut = (s, n) => String(s == null ? "" : s).slice(0, n);
  const LIMITS = { short: 300, answer: 4000, jd: 3000, keyItem: 300, keyItems: 8 };

  const keyList = key => (Array.isArray(key) ? key : [])
    .slice(0, LIMITS.keyItems).map(k => "- " + cut(k, LIMITS.keyItem)).join("\n");

  const Prompts = {
    LIMITS,

    // A realistic follow-up question based on the candidate's first answer.
    followUp({ company, roundType, role, jd, question, answer }) {
      const who = company && company !== "Other company" ? cut(company, LIMITS.short) + " " : "";
      const jdCtx = jd ? `\nThe candidate's job description (use it to make the question realistic):\n"""${cut(jd, LIMITS.jd)}"""` : "";
      return `You are a realistic ${who}interviewer running a ${cut(roundType, LIMITS.short)} for a ${cut(role, LIMITS.short)} candidate (a college student).${jdCtx}
Question asked: "${cut(question, LIMITS.short)}"
Candidate's answer: """${cut(answer, LIMITS.answer)}"""
Ask exactly ONE short follow-up question (max 30 words) that probes the vaguest, weakest or most interesting part of their answer, the way a real interviewer would. Return only the question, no preamble.`;
    },

    // Grading. bank is "behavioral", "product", or a technical bank (technical, data, ml).
    // key is the reviewed answer key (or framework); an empty key means none has been reviewed yet.
    feedback({ company, roundType, role, bank, key, question, answer, followUp, reply }) {
      const tech = bank !== "behavioral", prod = bank === "product";
      const hasKey = Array.isArray(key) && key.length > 0;
      const rubric = !tech
        ? `This is a BEHAVIORAL question. Use correctness 0-4 for STAR completeness (Situation, Task, Action, Result with a concrete outcome). List missing STAR parts in "missed".`
        : !hasKey
        ? `This is a ${prod ? "PRODUCT SENSE" : "TECHNICAL"} question written from the candidate's job description. There is NO reviewed answer key yet: grade correctness from well-established knowledge, list gaps in "missed", and set confidence to "low".`
        : prod
        ? `This is a PRODUCT SENSE question. There is no single right answer: grade CORRECTNESS 0-4 as how well the answer covers this reviewed framework:\n${keyList(key)}\nList framework steps the candidate skipped or handled weakly in "missed".`
        : `This is a TECHNICAL question. Grade CORRECTNESS strictly against this reviewed answer key, not against your own opinion:\n${keyList(key)}\ncorrectness 0-4 = how many key points are covered correctly, minus anything stated that is factually wrong. List key points the candidate missed or got wrong in "missed", worded like the key.`;
      return `You grade mock interview answers for college students. Be honest and specific; never inflate scores.
Company: ${cut(company, LIMITS.short)}. Round: ${cut(roundType, LIMITS.short)}. Role: ${cut(role, LIMITS.short)}.
Question: "${cut(question, LIMITS.short)}"
Answer: """${cut(answer, LIMITS.answer)}"""
Follow-up: "${cut(followUp, LIMITS.short)}"
Reply: """${cut(reply, LIMITS.answer)}"""
${rubric}
Return JSON only, with this shape:
{"correctness":0-4,"correctness_note":"one sentence","clarity":0-4,"clarity_note":"one sentence","reasoning":0-4,"reasoning_note":"one sentence","missed":["..."],"quote":"a short exact quote from their answer that most needs work","one_fix":"the single most useful change, one sentence","confidence":"high or low (low if you cannot verify correctness against the key)"}`;
    },

    // A new question written from the job description.
    jdQuestion({ role, label, jd }) {
      return `Write ONE realistic ${cut(label, LIMITS.short)} interview question for a ${cut(role, LIMITS.short)} candidate, based on this job description. Return only the question.\n"""${cut(jd, LIMITS.jd)}"""`;
    },

    // A new question that targets the points the candidate missed.
    weakQuestion({ role, question, missed, tech }) {
      const list = (Array.isArray(missed) ? missed : []).slice(0, LIMITS.keyItems).map(m => cut(m, LIMITS.keyItem)).join("; ");
      return `Write ONE new interview question (different wording from "${cut(question, LIMITS.short)}") that specifically tests these weak spots of a ${cut(role, LIMITS.short)} candidate: ${list}. ${tech ? "It should be answerable by covering exactly those points." : "It should be a behavioral question that forces a complete STAR answer."} Return only the question.`;
    }
  };

  // Which prompts return JSON, and which model tier each one needs.
  Prompts.SPEC = {
    followUp: { json: false, tier: "quick" },
    feedback: { json: true, tier: "default" },
    jdQuestion: { json: false, tier: "quick" },
    weakQuestion: { json: false, tier: "quick" }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = Prompts;
  else root.Prompts = Prompts;
})(typeof window !== "undefined" ? window : globalThis);
