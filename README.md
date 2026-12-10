# JD-to-Résumé Gap Map

[![check](https://github.com/mprathirao-stack/jd-resume-gap-map/actions/workflows/check.yml/badge.svg)](https://github.com/mprathirao-stack/jd-resume-gap-map/actions/workflows/check.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

Paste a job description and a résumé, and see every requirement rated covered, partly or gap,
each backed by a line that the code has confirmed is in the résumé. Built for
job seekers tailoring an application, and for recruiters screening against a posting.

![The fictional sample analyzed: 9 requirements, 4 covered, 2 partly, 3 gaps, a coverage score of 64 out of 100, and each rating backed by a quote checked against the résumé](docs/img/app.png)

**Try it live at [gapmap.mprathi.com](https://gapmap.mprathi.com)**, or run it locally in 60 seconds with the commands [below](#run-it-in-60-seconds). A fresh
clone runs offline by replaying a recorded model answer for the built-in sample; connect it to an
AI to analyze your own text.

## Why I built this

Most "résumé match" tools hand back a single score and a list of keywords, and they let a language
model make the final call. Language models are good at reading a messy job posting, but they also
invent evidence: ask one whether a résumé shows "risk management" and it may quote a line the
résumé never had. A score built on made-up quotes is worse than no score, because people trust it.

This project splits the work the way I would in a production AI feature: the model reads, and code
makes the final call. The model pulls the requirements out of the posting and proposes a rating and
a quote for each. Plain code then checks every quote against the résumé, throws out the ones it
can't find, and computes the score with rules anyone can read.

It speaks to **technical program and product roles in AI/ML platforms and applied AI**: human-in-the-loop
design, guardrails on model output, schema validation, explainable scoring and cost limits on a public
AI feature.

## What I decided

| Decision                                                                                                                                                                                                                             | Why                                                                                                                                                                       | Trade-off                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **Code makes the final call**                                                                                                                                                                                                        | The model is good at turning a messy posting into a clean list; it is not trustworthy as the final judge of evidence.                                                     | Two model calls per analysis instead of one.                                                                                             |
| **Every quote is verified against the résumé** (ignoring case, spacing, bullets, dash styles, invisible PDF characters and quote marks or a full stop around the quote; at least 8 characters, or a whole résumé line such as "PMP") | A rating whose quote isn't in the résumé is downgraded to _gap_ and marked "unverified", so a made-up quote can never raise the score.                                    | A real match the model paraphrased instead of copying is lost; the advice list flags it as "unclear" so the person can make it explicit. |
| **The model's answers are validated like any outside input** (zod schemas, JSON-schema output)                                                                                                                                       | A malformed answer becomes a clear error, never a guessed default.                                                                                                        | Occasionally the visitor sees "please try again" instead of a partial result.                                                            |
| **A score anyone can recompute**: must-haves count 2, nice-to-haves 1; covered earns full credit, partly half, gap nothing                                                                                                           | A hiring manager can check the number by hand and argue with the weights.                                                                                                 | Simpler than a learned model; it can't tell a critical must-have from a routine one.                                                     |
| **Three ways to get the AI's answers** (`AI_MODE`): Workers AI in production, any OpenAI-compatible server (a local vLLM or Ollama running the same open model), or a **recorded** answer for the sample                             | Anyone can clone and run it in a minute with no account, CI can run the browser tests with no AI, and development costs nothing. The page always says which one answered. | The recorded mode can only analyze the sample, and its answer is from one day's run of the model.                                        |
| **Cost guardrails for a public demo**: both inputs capped at 20,000 characters, at most 20 requirements, 5 live analyses a minute per visitor, and the sample always replayed from its recording                                     | A free demo shouldn't let one visitor drain the AI allowance, and the first click a visitor makes should work even when the AI is busy.                                   | Longer text is refused with a request to paste only the key sections; the sample shows a recorded answer, not a live one.                |
| **The visitor's text is treated as data** (the prompts say so, and the code strips triple quotes so it can't break out of its quoted block)                                                                                          | A public AI page will get "ignore your instructions" pasted into it.                                                                                                      | A prompt can't guarantee the model obeys; the real protection is that the code, not the model, checks quotes and scores.                 |

Each decision is written up in [`docs/decisions.md`](docs/decisions.md).

## Results

- **The engine works end to end with a stand-in AI**: tests feed the full analysis a good answer,
  an invented quote, a non-JSON answer, a wrong-shaped answer and an empty requirement list, and
  check the rating, the 0-100 score and the advice each time.
- **Invented quotes are thrown out:** a test gives the analysis a quote the résumé doesn't contain
  ("Owned the risk register for 9 programs") and checks it becomes a gap marked _unverified_.
- **Quality:** CI runs Biome lint, strict types, 71 unit tests, a production build and the browser
  tests on every push. The unit tests cover the rate limit and error messages, PDF reading, quote
  verification, scoring, the analysis and its prompt guards, the AI settings and clients, the
  Markdown export, and the recorded sample replayed through the real checks.
- **Measured on the live model:** I ran 12 fictional analyses: six postings in insurance, banking,
  health care, pharma, airlines and payments, each with a résumé that fits and one that doesn't.
  **48 of 49 quotes the model offered were found in the résumé (98%)**, and the model invented no
  evidence. A first run lost two real certifications ("PMP", "CISM") to the 8-character minimum;
  short quotes now count when they are a whole résumé line (D17). Résumés that don't fit scored 0 to
  23; ones that fit, 69 to 96. The run used 244 of the 10,000 free daily Workers AI units. Details
  and every thrown-out quote: [`docs/quote-measurement.md`](docs/quote-measurement.md).
- **The page is tested in a real browser:** 15 Playwright tests run the sample end to end. They
  check the score, the quotes, the advice, PDF upload, the error messages, Copy as Markdown and the
  "How it works" panel, and run axe accessibility checks in light and dark mode with the results
  showing.

The "Try the sample" inputs ([`src/lib/samples.ts`](src/lib/samples.ts)) are **fictional**: a made-up
candidate, made-up employers and a made-up insurer's job posting, designed so the sample shows all
three ratings.

## Tech stack

TypeScript (strict) · React 19 · TanStack Start · Cloudflare Workers and Workers AI (Gemma 4,
Apache-2.0) · zod (TypeScript schema validation) · Tailwind CSS and shadcn/ui · Bun · Biome · Playwright

## Run it in 60 seconds

Needs [Bun](https://bun.sh) and [Node.js](https://nodejs.org) (the Cloudflare CLI runs on it).

```bash
git clone https://github.com/mprathirao-stack/jd-resume-gap-map && cd jd-resume-gap-map
bun install && bun add -g cf
cp .dev.vars.example .dev.vars   # AI_MODE=recorded: runs offline, sample only
bun run dev                      # open http://localhost:3000 and click "Try the sample"
```

`bun run check` runs lint, types, the unit tests and a production build; `bun run test:e2e` runs
the browser tests (the first time on Linux ARM, run `bunx playwright install chromium`).

**To analyze your own text**, set `AI_MODE` in `.dev.vars`:

- `openai`, with `OPENAI_BASE_URL` and `OPENAI_MODEL`: any OpenAI-compatible server, such as a
  local [vLLM](https://docs.vllm.ai) or [Ollama](https://ollama.com) serving Gemma 4. No account needed.
- `workers-ai`: Cloudflare Workers AI, as in production. Needs a free Cloudflare account and
  `cf auth login` once.

## How it works

```mermaid
flowchart LR
    JD["Job description"] --> A1["AI: list the<br/>requirements<br/>must / nice"]
    A1 --> A2["AI: rate each one<br/>and quote the résumé"]
    CV["Résumé"] --> A2
    A2 --> Z["zod: is the answer<br/>the right shape?"]
    Z --> Q["code: is each quote<br/>really in the résumé?"]
    Q -->|yes| K["Keep the AI's rating"]
    Q -->|no| GAP["Mark it a gap,<br/>quote dropped"]
    K --> S["code: score 0-100<br/>and what to add"]
    GAP --> S
```

- **[`src/lib/gap.ts`](src/lib/gap.ts)**: the shapes (requirement, the AI's proposed match, the
  verified match), `verifyQuote`, `applyVerification` and `scoreCoverage`. No AI here: plain,
  tested rules.
- **[`src/lib/analyze.ts`](src/lib/analyze.ts)**: the whole analysis. The two prompts, input caps,
  parsing and validating the AI's answers, and the advice list (must-haves first). The AI is passed
  in as a function, so tests can use a fake one.
- **[`src/lib/ai-providers.ts`](src/lib/ai-providers.ts)**: reads the `AI_MODE` settings (checked
  with zod), the OpenAI-compatible client and the recorded-answer replay. Both live clients send the
  same request: JSON-schema output, temperature 0.
- **[`src/server/ai.ts`](src/server/ai.ts)**: picks the AI from the settings, including the Workers
  AI call, and reports which one answered.
- **[`src/server/analyze.ts`](src/server/analyze.ts)**: the server function the page calls. It
  shows the visitor friendly errors and logs the rest.
- **[`src/routes/index.tsx`](src/routes/index.tsx)** and
  **[`src/components/app/`](src/components/app/)**: the page. The form checks the input with the same
  zod schema as the server before sending. The results show the score, the advice and every
  requirement with its quote (or, when the check threw a quote out, the quote the AI offered).
  Loading, error and empty states each have their own view, and a "How it works" panel explains the checks.
- **[`src/lib/report.ts`](src/lib/report.ts)**: the results as Markdown, for the "Copy as Markdown" button.
- **[`src/lib/pdf.ts`](src/lib/pdf.ts)** and **[`src/components/app/pdf-upload.tsx`](src/components/app/pdf-upload.tsx)**:
  "Upload a PDF" reads the résumé's text in the browser with [unpdf](https://github.com/unjs/unpdf)
  (MIT, Mozilla's PDF.js), so the file never leaves the visitor's machine. Scans, damaged files and
  other file types each get a plain explanation.
- **[`src/lib/guardrails.ts`](src/lib/guardrails.ts)**: the per-visitor rate limit (5 live analyses a
  minute, keyed on a hash of the visitor's address, never the address) and the plain messages shown
  when the AI can't answer.
- **[`scripts/record-sample.ts`](scripts/record-sample.ts)**: re-records the sample's answer from
  any OpenAI-compatible server into [`src/lib/sample-answers.ts`](src/lib/sample-answers.ts).
- **[`src/lib/samples.ts`](src/lib/samples.ts)**: the fictional sample, with a test that keeps it
  useful (its evidence lines are in the résumé, its gaps are not).

## What's next

See [`docs/roadmap.md`](docs/roadmap.md).

<img src="docs/img/results-dark.png" alt="The results in dark mode: the coverage score, what to add, and the requirement-by-requirement table" width="70%">

## Docs

- [`docs/one-pager.md`](docs/one-pager.md): the problem, users, success metrics and scope
- [`docs/decisions.md`](docs/decisions.md): the decision log
- [`docs/roadmap.md`](docs/roadmap.md): milestones
- [`docs/quote-measurement.md`](docs/quote-measurement.md): how often the live model's quotes pass the check
- [`docs/resume-and-linkedin.md`](docs/resume-and-linkedin.md): résumé bullet and LinkedIn blurb

## License

MIT. See [LICENSE](LICENSE).
