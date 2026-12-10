# Résumé and LinkedIn text

Every number below comes from this repository's code, tests and measurement. The sample data is
fictional. Live demo: [gapmap.mprathi.com](https://gapmap.mprathi.com).

## Résumé bullet

**Short (one line):**

> Built an open-source job-description-to-résumé gap analyzer (TypeScript, Cloudflare Workers AI)
> in which the AI extracts requirements and proposes matches, and code checks every quote and
> computes an explainable score. On 12 fictional analyses with the live model, 48 of 49 quotes
> passed the check, with no invented evidence; 71 unit tests and 15 browser tests run in CI.

**Longer (projects section):**

> **JD-to-Résumé Gap Map** (open source, TypeScript · TanStack Start · Cloudflare Workers AI · zod)
> - Designed a pipeline in which an open model extracts must-have and
>   nice-to-have requirements, and deterministic code verifies each quoted line against the
>   résumé, downgrading invented evidence to a gap.
> - Measured the check on the production model over 12 fictional analyses: no invented evidence;
>   traced the only losses to the minimum quote length, fixed the rule, and re-measured at 98%.
> - Treated model output as untrusted input: JSON-schema responses validated with zod, clear
>   errors instead of guessed defaults, and input caps plus a per-visitor rate limit to bound a
>   public demo's AI cost.
> - Made the score explainable (published weights for must/nice and covered/partly/gap) and
>   tested the full analysis with a stand-in AI covering good, invented and malformed answers.
> - Built the results page (requirement, rating, verified quote, score, what to add) with an
>   offline mode that replays a recorded model answer, so the app runs on a fresh clone and its
>   browser and accessibility tests run in CI with no AI or account.

## LinkedIn "Featured" blurb

> **JD-to-Résumé Gap Map: checks which job requirements a résumé meets, with evidence**
> Résumé match tools often let an AI decide on its own, and AIs invent evidence. I built a gap
> map where the AI reads the job posting and proposes matches, and plain code checks every quote
> against the résumé before it counts. Each requirement comes back covered, partly or gap, with
> the line that proves it and a score anyone can recompute. Measured on the live model, 48 of 49
> quotes pass the check, with no invented evidence. TypeScript on Cloudflare Workers AI,
> with automated browser and accessibility tests.
