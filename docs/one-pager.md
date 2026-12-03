# One-pager: JD-to-Résumé Gap Map

## Problem

Tailoring a résumé to a job posting means reading the posting line by line and asking, for each
requirement, "does my résumé show this, and where?" Existing match tools answer with one score and
a keyword list, and many let a language model decide the match on its own. Models invent
evidence, so the score can't be trusted, and nobody can see why it came out the way it did.

## Users

| User                            | What they need                                                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Job seeker**                  | See which requirements my résumé covers, which it only partly covers, and what to add or make explicit before I apply. |
| **Recruiter or hiring manager** | A quick, explainable read of how a résumé lines up with a posting, with the evidence next to each requirement.         |
| **Career coach**                | A shared, checkable view to discuss with a client, rather than an opaque score.                                        |

## Success metrics (for a real rollout)

- Share of the model's quotes that pass verification (how often it tries to invent evidence).
- Share of analyses that finish without an error.
- Time from paste to result.
- Whether people change their résumé after a run (a second run on the same posting with a higher score).

## Scope

**In:** requirement extraction (must / nice), a rating and verified quote per requirement, a 0-100
score with published weights, a "what to add or make explicit" list, a fictional sample, input
caps for a public demo.

**Not now:** saving results, sign-in, rewriting the résumé, comparing one résumé against many jobs.
See [`roadmap.md`](roadmap.md).
