# AI Interview Coach

**Know exactly what's coming in your interview.**

AI Interview Coach helps CS students prepare for a specific internship or entry-level interview. Pick a company, role and interview date, and it builds a day-by-day roadmap from that company's interview structure, runs practice rounds with an AI interviewer that asks follow-ups, and grades answers against reviewed answer keys, so a confident wrong answer never scores as "ready."

Built by Team 09 (BVYHA Collective) for CS 175: Entrepreneurship in Computing at UC Riverside, Fall 2026.

- **Live demo:** https://claude.ai/artifact/XGMvgZ3nNfbwPAx6WWd8gX
- **Landing page:** https://claude.ai/artifact/MJvBGXMZ6CJaeiAfRsRnoz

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

The app is a static site: open `index.html` in a browser (or serve the folder, e.g. `npx serve .`).

| File | Purpose |
|---|---|
| `index.html` | Page structure |
| `styles.css` | Styles (brand colors, layout) |
| `js/data.js` | Company interview structures, roles and question banks with answer keys. Edit this to add companies or questions. |
| `js/app.js` | App logic: roadmap, practice flow, AI calls, grading rule, readiness, streak, voice |

- The roadmap, timer, readiness tracker and streak work anywhere.
- The AI interviewer, voice input and read-aloud use Claude's artifact capabilities, so they only run in the hosted demo. Running the AI outside Claude (with our own API key and a small backend) is on the roadmap below.

## Data status

Company interview structures, answer keys and product frameworks are drafts. Team 09 is verifying each one against public interview reports before the UCR pilot.

## Roadmap

1. ~~Split the app into separate files~~ (done)
2. Backend with our own AI API key so the interviewer runs outside Claude
3. Tests for the roadmap math and the "correctness first" ready rule
4. Development write-up: architecture, design choices, what's left

## Team

Yuvika Shiv (CEO), Brandon Nguyen (CTO), Andrew Do (CFO), Vincent Nguyen (CPO), Heli Vaghasia (COO)

Built with help from Claude (Anthropic).
