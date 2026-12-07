# Roadmap

Progress is tracked on GitHub: [milestones](https://github.com/mprathirao-stack/jd-resume-gap-map/milestones?state=all) for each stage below, and [issues](https://github.com/mprathirao-stack/jd-resume-gap-map/issues) for the work in each.

| Milestone       | What                                                                                                                                                  | Status                                                                                                                          |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| M1. Engine      | Shapes and scoring, quote verification, fictional sample, the two-step AI analysis with a fake AI in tests                                            | Done                                                                                                                            |
| M2. The page    | Two text boxes, "Try the sample", Analyze, a results grid (requirement, must/nice, rating, quote), the score and the "what to add" list; browser test | Done                                                                                                                            |
| M3. PDF upload  | Read a PDF résumé in the browser (`unpdf`), so the file never leaves the visitor's machine                                                            | Done                                                                                                                            |
| M4. Guardrails  | Per-visitor rate limit; friendly errors for AI down, too long, too many tries, each tested                                                            | Done                                                                                                                            |
| M5. Hosted demo | Deploy to Cloudflare Workers; measure how often the model's quotes pass verification                                                                  | Done: live at [gapmap.mprathi.com](https://gapmap.mprathi.com); 50 of 52 quotes pass ([measurement](quote-measurement.md), D16) |
| M6. Own brand   | Résumé-page mascot, teal palette, highlighted quotes, Fraunces headings, new link-preview card (D15)                                                  | Done                                                                                                                            |

## Before the hosted demo (done)

- The sample always replays its recording: instant, free and working even when the AI is down.
- Copy the results as Markdown; a "How it works" panel; a link to the source code on every page.
- Prompt guards against pasted instructions; at most 20 requirements enforced in code.
- Quote checks forgive quote marks, a trailing full stop and invisible PDF characters.

## Later

- Let a short quote count when it is a whole item in the résumé (a line or a skills-list entry), so
  certifications such as "PMP" or "CISM" aren't thrown out (the only losses in the measurement, D16).

- Compare one résumé against several saved postings (needs a database).
- Suggest honest rewrites of résumé bullets for "partly" matches, never adding claims.
- Show the model's raw answer next to the verified one, as a "how it decided" view. (Started: when
  the check throws a quote out, the page now shows the quote the AI offered.)

## What I'd do differently

- Build the thinnest page first, alongside the engine, so there is something to show and real
  model output to learn from sooner.
- Plan for a browser-test setup that doesn't need the cloud AI from the start. (Done in M2: the
  recorded-answer mode now runs the page offline, in CI and on a fresh clone.)
