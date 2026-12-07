# Résumé and LinkedIn text

Every number below comes from this repository's code and tests. The sample data is fictional.
Add the live link once it is deployed.

## Résumé bullet

**Short (one line):**

> Built an open-source job-description-to-résumé gap analyzer (TypeScript, Cloudflare Workers AI)
> where the AI extracts requirements and proposes matches, and code verifies every quoted piece of
> evidence and computes an explainable score; measured on the live model, 50 of 52 quotes pass the
> check with no invented evidence; 68 unit tests and 15 browser tests in CI.

**Longer (projects section):**

> **JD-to-Résumé Gap Map** (open source, TypeScript · TanStack Start · Cloudflare Workers AI · zod)
> - Designed an "AI reads, code judges" pipeline: an open model extracts must-have and
>   nice-to-have requirements, and deterministic code verifies each quoted line against the
>   résumé, downgrading invented evidence to a gap.
> - Measured the check on the production model over 12 fictional analyses: 96% of quotes verified,
>   none invented; traced the two losses to the minimum quote length and logged the fix on the roadmap.
> - Treated model output as untrusted input: JSON-schema responses validated with zod, clear
>   errors instead of guessed defaults, and input caps plus a per-visitor rate limit to bound a
>   public demo's AI cost.
> - Made the score explainable (published weights for must/nice and covered/partly/gap) and
>   tested the full analysis with a stand-in AI covering good, invented and malformed answers.
> - Built the results page (requirement, rating, verified quote, score, what to add) with an
>   offline mode that replays a recorded model answer, so the app runs on a fresh clone and its
>   browser and accessibility tests run in CI with no AI or account.

## LinkedIn "Featured" blurb

> **JD-to-Résumé Gap Map: which requirements does this résumé really meet?**
> Résumé match tools often let an AI decide on its own, and AIs invent evidence. I built a gap
> map where the AI reads the job posting and proposes matches, and plain code checks every quote
> against the résumé before it counts. Each requirement comes back covered, partly or gap, with
> the line that proves it and a score anyone can recompute. Measured on the live model, 50 of 52
> quotes pass the check, with no invented evidence. TypeScript on Cloudflare Workers AI,
> with automated browser and accessibility tests.
