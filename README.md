# AI Interview Coach

**Know exactly what's coming in your interview.**

AI Interview Coach helps CS students prepare for a specific internship or entry-level interview. Pick a company, role and interview date, and it builds a day-by-day roadmap from that company's interview structure, runs practice rounds with an AI interviewer that asks follow-ups, and grades answers against reviewed answer keys, so a confident wrong answer never scores as "ready."

Built by Team 09 (BVYHA Collective) for CS 175: Entrepreneurship in Computing at UC Riverside, Fall 2026.

- **Live demo Website:** https://claude.ai/artifact/XGMvgZ3nNfbwPAx6WWd8gX
-  **Google form sign up here:** https://claude.ai/artifact/XGMvgZ3nNfbwPAx6WWd8gX

## Features

| Step | What it does |
|---|---|
| Set your target | Company (IBM, Google, Amazon, Meta, Microsoft, Apple, Salesforce, JPMorgan Chase, or general), role (SWE, data science, ML/AI, PM) and interview date; optional job description |
| Roadmap | Days-until countdown, a day-by-day plan built from the company's rounds, a "today" task with a streak, and a readiness tracker per round |
| Practice | Role-specific question bank, 2-minute timer, AI follow-up question based on your answer, voice input and read-aloud where supported |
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

## Data status

Company interview structures, answer keys and product frameworks are drafts. Team 09 is verifying each one against public interview reports before the UCR pilot.

## Roadmap

1. ~~Split the app into separate files~~ (done)
2. ~~Backend with our own AI API key so the interviewer runs outside Claude~~ (done)
3. ~~Tests for the roadmap math and the "correctness first" ready rule~~ (done: `npm test`)
4. ~~Development write-up~~ (done: [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md))

## Team

Yuvika Shiv (CEO), Brandon Nguyen (CTO), Andrew Do (CFO), Vincent Nguyen (CPO), Heli Vaghasia (COO)

Built with help from Claude (Anthropic).
