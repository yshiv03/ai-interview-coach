# Development write-up

AI Interview Coach, Team 09 (BVYHA Collective), CS 175 Fall 2026

## Summary

We built a working text-first MVP of AI Interview Coach: a web app that turns a student's company, role and interview date into a day-by-day prep roadmap, runs practice rounds with an AI interviewer that asks follow-up questions, and grades answers against reviewed answer keys. It is written in HTML, CSS and JavaScript with a small Node.js backend, about 800 lines including 13 automated tests. It runs as a hosted demo inside Claude and locally with `npm start`.

## What it does

1. **Set your target.** The student picks one of 8 companies (or a general structure), one of 5 roles (SWE intern, entry-level SWE, data science, ML/AI, product management) and an interview date. They can paste a job description.
2. **Roadmap.** The app counts the days left and splits them into phases: learning the process, one block per interview round in that company's order, then full mock rounds. A "today" task, a practice streak and a readiness tracker per round sit on top.
3. **Practice.** Each round pulls a question from a role-specific bank. A 2-minute timer runs. After the student answers, the AI asks one follow-up based on what they actually said. Voice input and read-aloud work in the hosted demo.
4. **Feedback you can trust.** The AI scores correctness, clarity and reasoning from 0 to 4. For technical questions, correctness is graded against a reviewed answer key, not the AI's own opinion; behavioral answers are graded on STAR; product answers on a framework. The student sees what they missed and the one line to fix.
5. **Improve.** "Practice my weak spot" writes a new question aimed at the points the student missed. Questions written from a job description have no reviewed key, so they are always flagged for human review.
6. **Share and earn.** A Google Form collects how real interviews were structured, which will keep company roadmaps current in exchange for a free week.

## Architecture

```
Browser                                         Server (server.js)
index.html + styles.css                         - serves the app files (allow-list)
js/data.js     companies, roles, answer keys    - POST /api/ai
js/core.js     roadmap math, ready rule, streak     validates request type
js/prompts.js  every AI prompt  <-- shared -->      builds the prompt (js/prompts.js)
js/app.js      UI flow, state, AI calls             calls the Anthropic API with the server key
                 |                                  returns text or parsed JSON
                 +-- in the hosted demo: Claude directly (no key needed)
                 +-- elsewhere: fetch("/api/ai")
```

## Design choices

- **The "ready" rule is in code, not in the AI.** An answer counts as ready only if correctness, clarity and reasoning are each at least 3/4 (`Core.isReady`). The AI only supplies scores. A fluent but wrong answer can't be marked ready, which is the core of our "feedback you can trust" promise.
- **Answer keys live in data, not prompts.** `js/data.js` holds every company structure and answer key, so teammates can verify and edit content without touching code, and every grading prompt quotes the key it grades against.
- **One set of prompts for both modes.** `js/prompts.js` is loaded by the browser and by the server, so the hosted demo and the backend ask the AI exactly the same thing.
- **The API key never reaches the browser.** The server accepts a request type and fields, not a free-form prompt, and builds the prompt itself. Inputs are length-limited and each IP is rate-limited, so the endpoint can't easily be used as a general-purpose AI proxy.
- **Two model tiers.** Follow-ups and new questions use a fast, cheaper model; grading uses a stronger one, since grading accuracy matters most.
- **No dependencies.** The server and tests use only Node built-ins, which keeps setup to one command and avoids supply-chain risk.
- **Text first, voice second.** Typing works everywhere; voice is an add-on where the platform supports it, matching our deck's "text-first MVP" plan.

## Challenges

- **Trusting AI feedback.** Our professor's main concern was that a confident but wrong answer could score well. We addressed it with key-based grading, the code-enforced ready rule, and automatic human-review flags when there is no reviewed key or the AI reports low confidence.
- **Running in two environments.** The hosted demo can call Claude directly, but a real deployment needs our own key. We put one `ai()` entry point in the app that picks the right path, and moved prompts into a shared file so the two paths can't drift apart.
- **A roadmap bug found by tests.** With very short timelines (for example, an interview tomorrow), the original roadmap could list a day twice. A test that checks every company for every timeline from 1 to 60 days caught it, and we fixed the day counter.

## Testing

`npm test` runs 13 tests with Node's built-in test runner:

- every roadmap covers each day exactly once, for every company and 1–60 days
- rounds appear in the company's order, followed by mock rounds
- the ready rule rejects any answer below 3/4 on any criterion
- streak counting, score clamping and day counting
- the server with a mocked AI: it serves only allow-listed files (never `server.js` or `.env`), grades against the provided key, returns parsed JSON, rejects unknown requests and bad JSON, and cuts over-long answers

## What's left

- **Verify the content.** Company interview structures and answer keys are drafts; each needs checking against public interview reports, and answer keys need review by someone with the right expertise.
- **Accounts and storage.** Progress and streaks are saved only in the student's browser. The pilot needs sign-in and a database.
- **Share-your-interview pipeline.** Reports arrive in a Google Form; they still need a review step and a way to feed accepted reports into the roadmaps.
- **Payments.** The $10/month plan and $15 five-pack are not built yet.
- **Voice outside the demo.** Voice input and read-aloud currently rely on the hosted demo's capabilities.
- **Deployment.** The backend runs locally; it needs hosting with the API key set as a secret before the UCR pilot.

We built this with help from Claude (Anthropic) for code and drafting; the team reviewed and tested the work.
