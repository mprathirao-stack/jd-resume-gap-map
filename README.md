# JD-to-Résumé Gap Map

[![check](https://github.com/mprathirao-stack/jd-resume-gap-map/actions/workflows/check.yml/badge.svg)](https://github.com/mprathirao-stack/jd-resume-gap-map/actions/workflows/check.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

Paste a job description and a résumé, and see every requirement rated **covered**, **partly** or
**gap**, each backed by a line from the résumé that the code has checked is really there. Built for
job seekers tailoring an application, and for recruiters screening against a posting.

> **Status: work in progress.** The analysis engine (AI extraction, quote verification, scoring and
> advice) is built and tested. The web page that puts it in front of people is the next milestone;
> today the app still serves a placeholder home page, so there is no screenshot or live demo yet.
> See [`docs/roadmap.md`](docs/roadmap.md).

## Why I built this

Most "résumé match" tools hand back a single score and a list of keywords, and they let a language
model make the final call. Language models are good at reading a messy job posting, but they also
invent evidence: ask one whether a résumé shows "risk management" and it may quote a line the
résumé never had. A score built on made-up quotes is worse than no score, because people trust it.

This project splits the work the way I would in a production AI feature: **the AI reads, the code
judges.** The model pulls the requirements out of the posting and proposes a rating and a quote
for each; plain code then checks every quote against the résumé, throws out the ones it can't find,
and computes the score with rules anyone can read.

It speaks to **technical program and product roles in AI/ML platforms and applied AI**: human-in-the-loop
design, guardrails on model output, schema validation, explainable scoring and cost limits on a public
AI feature.

## What I decided

| Decision                                                                                                                   | Why                                                                                                                                    | Trade-off                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **AI reads, code judges**                                                                                                  | The model is good at turning a messy posting into a clean list; it is not trustworthy as the final judge of evidence.                  | Two model calls per analysis instead of one.                                                                                             |
| **Every quote is verified against the résumé** (ignoring case, spacing, bullets and dash styles; at least 8 characters)    | A rating whose quote isn't in the résumé is downgraded to _gap_ and marked "unverified", so a made-up quote can never raise the score. | A real match the model paraphrased instead of copying is lost; the advice list flags it as "unclear" so the person can make it explicit. |
| **The model's answers are validated like any outside input** (zod schemas, JSON-schema output)                             | A malformed answer becomes a clear error, never a guessed default.                                                                     | Occasionally the visitor sees "please try again" instead of a partial result.                                                            |
| **A score anyone can recompute**: must-haves count 2, nice-to-haves 1; covered earns full credit, partly half, gap nothing | A hiring manager can check the number by hand and argue with the weights.                                                              | Simpler than a learned model; it can't tell a critical must-have from a routine one.                                                     |
| **Cost guardrails for a public demo**: both inputs capped at 20,000 characters, at most 20 requirements                    | A free demo shouldn't let one visitor drain the AI allowance.                                                                          | Very long postings get cut short.                                                                                                        |

Each decision is written up in [`docs/decisions.md`](docs/decisions.md).

## Results

- **The engine works end to end with a stand-in AI**: tests feed the full analysis a good answer,
  an invented quote, a non-JSON answer, a wrong-shaped answer and an empty requirement list, and
  check the rating, the 0-100 score and the advice each time.
- **Invented evidence never counts:** a test gives the analysis a quote the résumé doesn't contain
  ("Owned the risk register for 9 programs") and checks it becomes a gap marked _unverified_.
- **Quality:** 26 unit tests (21 on the gap-map logic: quote verification, scoring, the analysis
  and the sample), Biome lint, strict types and a production build, run by `bun run check` and in
  CI on every push.
- **Not yet measured:** how often the real model's quotes pass verification. That needs the page
  and real runs; it is the first number the next milestone should report.

The "Try a sample" inputs ([`src/lib/samples.ts`](src/lib/samples.ts)) are **fictional**: a made-up
candidate, made-up employers and a made-up insurer's job posting, designed so the sample shows all
three ratings.

## Tech stack

TypeScript (strict) · React 19 · TanStack Start · Cloudflare Workers and Workers AI (Gemma 4,
Apache-2.0) · zod · Tailwind CSS and shadcn/ui · Bun · Biome · Playwright

## Run it in 60 seconds

Needs [Bun](https://bun.sh) and [Node.js](https://nodejs.org) (the Cloudflare CLI runs on it).

```bash
git clone https://github.com/mprathirao-stack/jd-resume-gap-map && cd jd-resume-gap-map
bun install && bun add -g cf
bun run check          # lint, types, the 26 unit tests and a production build
```

To run the app itself (`bun run dev`, then http://localhost:3000) you need a free Cloudflare
account and `cf auth login` once, because the AI runs on Cloudflare's servers even in development.
`bun run test:e2e` runs the browser tests the same way.

## How it works

```
job description ──▶ AI: list the requirements ──▶ AI: rate each one + quote the résumé
                     (must / nice)                  (covered / partly / gap)
                                                              │
                                          zod: is the answer the right shape?
                                                              │
                                          code: is each quote really in the résumé?
                                                              │
                                          code: score 0-100 + "what to add" list
```

- **[`src/lib/gap.ts`](src/lib/gap.ts)**: the shapes (requirement, the AI's proposed match, the
  verified match), `verifyQuote`, `applyVerification` and `scoreCoverage`. No AI here: plain,
  tested rules.
- **[`src/lib/analyze.ts`](src/lib/analyze.ts)**: the whole analysis. The two prompts, input caps,
  parsing and validating the AI's answers, and the advice list (must-haves first). The AI is passed
  in as a function, so tests can use a fake one.
- **[`src/server/ai.ts`](src/server/ai.ts)**: the real AI call to Workers AI, with JSON-schema output
  and temperature 0.
- **[`src/server/analyze.ts`](src/server/analyze.ts)**: the server function the page will call. It
  shows the visitor friendly errors and logs the rest.
- **[`src/lib/samples.ts`](src/lib/samples.ts)**: the fictional sample, with a test that keeps it
  useful (its evidence lines are in the résumé, its gaps are not).

## What's next

See [`docs/roadmap.md`](docs/roadmap.md): the results page with "Try a sample", PDF upload read in
the browser, a per-visitor rate limit, then a hosted demo on Cloudflare.

## Docs

- [`docs/one-pager.md`](docs/one-pager.md): the problem, users, success metrics and scope
- [`docs/decisions.md`](docs/decisions.md): the decision log
- [`docs/roadmap.md`](docs/roadmap.md): milestones
- [`docs/resume-and-linkedin.md`](docs/resume-and-linkedin.md): résumé bullet and LinkedIn blurb

## License

MIT. See [LICENSE](LICENSE).
