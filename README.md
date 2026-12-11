# AI Interview Coach

**Know exactly what's coming in your interview.**
By: Yuvika Shiv, Brandon Nguyen, Vincent Nguyen, Heli Vaghasia and Andrew Do.

AI Interview Coach helps CS students prepare for an internship or entry level interview. Pick a company, role and interview date, and it builds a day-by-day roadmap from that company's interview structure, runs practice rounds with an AI interviewer that asks follow-up questions, and grades answers against reviewed answer keys and gives you a score, the correct answer and what you are weak on and should work on. 


- **Live demo Website:** https://claude.ai/artifact/XGMvgZ3nNfbwPAx6WWd8gX
- **Share your interview experience:** https://docs.google.com/forms/d/1i-VuSWCuPFEhQUhiM5bnI3fLscD_G312O_xivcyAi7c/edit
- **Join the waitlist:** https://docs.google.com/forms/d/1VymxF1sFQH-tFDlQH_T1QaKkGsLaEluS5rt9va4bA8A/edit

## Features

| Step | What it does |
|---|---|
| Set your target | Company, role, and interview date, |
| Roadmap | Days-until interview countdown, a day-by-day plan built from the company's rounds, a daily task with a streak, and a readiness tracker per round |
| Practice | Role-specific question bank, 2-minute timer, AI follow-up question based on your answer, voice input and read-aloud also offered |
| Feedback you can trust | Correctness graded against a reviewed answer key (or STAR / product framework), clarity and reasoning scores, what you missed, the line to fix, and a "ready" rule enforced in code |
| Improve | "Practice my weak spot" writes a new question targeting what you missed; job-description questions are flagged for human review because they have no reviewed key |
| Share and earn | Students share how their real interview was structured (no NDA content) to earn a free week |

## How to run

**Hosted demo:** open the live demo link above. It runs inside Claude, so no setup or API key is needed.

**Run it yourself** (Node 18+, no packages to install):

```bash
cp .env.example .env        # then put your Anthropic API key in .env
npm start                   # opens on http://localhost:3000
```

Run the tests with `npm test`.

Without a key, the roadmap, timer, readiness tracker and streak still work, and the AI features show a setup message. Voice input and read-aloud only work in the hosted demo.

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `styles.css` | Styles (brand colors, layout) |
| `js/data.js` | Company interview structures, roles and question banks with answer keys. Edit this to add companies or questions. |
| `js/prompts.js` | Every prompt sent to the AI, shared by the browser and the server |
| `js/core.js` | Pure logic with no DOM: roadmap math, the ready rule, streaks. Unit tested. |
| `js/app.js` | App logic: roadmap, practice flow, grading rule, readiness, streak, voice |
| `test/` | Unit tests for the core logic and the server (`npm test`, no packages needed) |
| `server.js` | Backend: serves the app and `POST /api/ai`, which calls the Anthropic API with the server's key, with input size limits and a per-IP rate limit |

## How the AI is used

| Call | Model tier | What it does |
|---|---|---|
| `followUp` | quick | One follow-up question based on the candidate's answer |
| `feedback` | default | Scores correctness against the reviewed answer key (or STAR / product framework), clarity and reasoning; returns JSON |
| `weakQuestion` | quick | New question targeting the points the candidate missed |
| `jdQuestion` | quick | New question from the job description (always flagged for human review) |

The "ready" decision is made in code, not by the AI: an answer is ready only if correctness, clarity and reasoning are each at least 3/4, so a confident but wrong answer can never pass.
