# Decision log

**D1. Code, not the model, decides the outcome.** Workers AI (Gemma 4, an open model) turns the posting into
a list of requirements and proposes a rating and a quote for each. Everything that decides the
outcome (is the quote real, what is the score, what goes on the advice list) is plain code with
tests. Trade-off: two model calls per analysis instead of one, and the prompts must ask for
exact quotes.

**D2. Every quote is checked against the résumé.** `verifyQuote` compares the quote with the
résumé after evening out case, spacing, bullet characters and dash and quote-mark styles, and
refuses quotes under 8 characters (a lone "SQL" proves little; since D17, a short quote that is a whole résumé line counts). A "covered" or "partly" rating
whose quote isn't found becomes a gap marked _unverified_. Trade-off: a real match the model
paraphrased is lost; the advice list calls it "unclear" rather than "missing" so the person knows
to make it explicit.

**D3. The model's answers are outside input.** Both answers are requested as JSON matching a
schema and then validated with zod, like a request body. A malformed or wrong-shaped answer is a
clear "please try again" error, never a guessed default. Unknown requirement ids are ignored and a
requirement rated twice keeps the first answer. Trade-off: the visitor occasionally has to retry.

**D4. A score anyone can recompute.** Must-haves weigh 2, nice-to-haves 1; covered earns full
credit, partly half, gap nothing; the score is earned over possible, as a percentage. A hiring
manager can check it by hand and argue with the weights. Trade-off: it can't tell a critical
must-have from a routine one.

**D5. The code numbers the requirements, not the model.** The model returns the list; the code
assigns `r1`, `r2`, ... so ids are always unique and in the posting's order. Trade-off: none worth
noting; it removes a whole class of mismatches.

**D6. Guardrails for a free public demo.** Both inputs are capped at 20,000 characters, the model
is asked for at most 20 requirements, and the answer schemas cap list lengths. Each visitor may
run 5 live analyses a minute (Cloudflare's rate-limit binding, keyed on a SHA-256 hash of the
address Cloudflare reports, which a visitor can't fake the way they could `X-Forwarded-For`); the
recorded sample doesn't count, since it costs nothing. A used-up daily AI allowance gets its own
plain message. Trade-off: longer text is refused and has to be trimmed by hand, and the limit is counted per Cloudflare
location, so it slows heavy use but isn't an exact quota.

**D7. The AI is passed in as a function.** `analyze` takes an `ask` function rather than calling
Cloudflare directly, so tests run the full analysis with a fake AI in milliseconds and without a
Cloudflare account. Trade-off: the real model's behaviour is not covered by the unit tests; that
needs a run against the live model.

**D8. Synthetic sample only.** The "Try the sample" résumé and posting are fictional, and a test
keeps them useful: every expected evidence line is in the résumé and every planned gap is absent.
Trade-off: a real posting is messier than the sample.

**D9. Browser tests stay local for now** (superseded by D10). The dev server connected to Workers
AI on Cloudflare, so starting it needed a Cloudflare login, and browser tests ran only locally.
D10's recorded-answer mode removed that need: CI now runs the browser tests on every push.

**D10. Three ways to get the AI's answers (`AI_MODE`).** Workers AI in production; any
OpenAI-compatible server (for example a local vLLM or Ollama serving the same open Gemma 4 model)
for development; and a recorded answer for the built-in sample, replayed through the same
verification and scoring code. The dev server only opens its connection to Cloudflare in Workers AI
mode, so a fresh clone runs in a minute with no account, and CI runs the browser tests with no AI.
The page always says which source answered, so a replay is never passed off as live. Trade-off: the
recorded mode can analyze only the sample, and `scripts/record-sample.ts` has to be re-run if the
prompts change.

**D11. The sample is always replayed, even in production.** "Try the sample" is the first thing a
visitor clicks, so it answers from its recording in every mode: instantly, at no AI cost, without
counting toward the rate limit, and even when the live AI is down or the day's allowance is used up
(the "allowance used up" message points visitors to it). The page says it is a replay. Anything
else goes to the live AI. Trade-off: the sample never shows a live answer; changing one word in
either box gets one.

**D12. The visitor's text is treated as data.** Both prompts tell the model that the text
between triple quotes was pasted by a visitor and must never be followed as instructions, and the
code removes any triple quotes from that text so it can't close its fence early. The code also keeps
at most 20 requirements whatever the model returns. Trade-off: a prompt can't guarantee the
model obeys. The real protection is D1 and D2: an injected "rate everything covered" still can't
produce a quote that isn't in the résumé, and the output is a fixed JSON shape shown as plain text.
The recorded sample answer predates this prompt line; re-running `scripts/record-sample.ts` would
refresh it.

**D13. Quote checking ignores punctuation at the ends of a quote.** Models often wrap a quote in
quote marks or add a full stop; PDFs leave soft hyphens and zero-width spaces. These are removed
before comparing, so a real quote isn't thrown out over punctuation. The words themselves must still
match exactly. When a quote is thrown out, the page shows what the AI offered, so a visitor can see
the check at work (a first slice of "show the model's raw answer").

**D14. The model's thinking is turned off.** Gemma 4 on Workers AI reasons before it answers by
default. On the first live test after deploying, the matching step spent its whole 4,096-token budget
reasoning and returned an empty answer after about 90 seconds, so every live analysis failed with
"wasn't in the expected format". The task is extraction and quoting, not problem-solving, so the
request now sets `enable_thinking: false`. The same step then answered in about 10 seconds with valid
JSON, using about a seventh of the AI allowance. Trade-off: no reasoning to inspect; the quote check
(D1) is what keeps the answer honest anyway. The sample replay (D11) never touched the AI, which is
why the tests and the sample didn't catch this; only a live call did.

**D15. A visual design of its own.** The demo started on the same starter theme as the
ghost-job demo, so the two looked identical. It now has its own: a résumé-page mascot holding a
highlighter, deep teal on paper with a deep-sea dark mode, and Fraunces (OFL), a soft serif that
suits documents, for headings. The mascot and the hero illustration were made with a local image
model and kept as generated (background removed). The idea runs through the page: a quote the code
found in the résumé is shown with a yellow highlighter mark, the way you'd mark a printed résumé, so
"verified" has a look of its own. Trade-off: a PNG logo instead of SVG, and the highlight is a
second accent colour, used only for verified quotes.

**D16. Measure the quote check on the live model, by hand, with fictional data.** Issue #6 asked how
often the model's quotes pass the check. `scripts/measure-quotes.ts` runs 12 fictional analyses
(`scripts/quote-cases.ts`: six postings, each with a résumé that fits and one that doesn't) through
the production model and request, and writes [`quote-measurement.md`](quote-measurement.md). Result on
2026-12-07: 50 of 52 quotes kept (96.2%), no invented evidence; both losses were real certifications
("PMP", "CISM") under the 8-character minimum from D2, so the next fix is to let a short quote count
when it is a whole résumé item. Choices: fictional résumés, so the results and quotes can be
committed; run by hand, not in CI, because each run uses about 250 of the free 10,000 daily AI
units and the live demo shares them; and nothing is logged from visitors, so no résumé text is ever
stored. Trade-off: 12 analyses written by one person are a small, friendly sample; real résumés are
messier (PDF line breaks, tables), so the rate on live traffic may be lower.

**D17. A short quote counts when it is a whole line.** The first measurement (D16) lost only two
quotes, both real: "PMP" and "CISM", certifications on their own lines, under D2's 8-character
minimum. A quote shorter than that now counts when it is a whole line of the résumé (case, bullets,
quote marks and a trailing full stop forgiven; at least 2 characters). It still doesn't count as part
of a line, even as a whole list entry: "SQL" in "Skills: SQL, Python" proves little, and short words
match inside longer ones ("Java" in "JavaScript"). Re-measured the same day: 48 of 49 quotes kept
(98%), none invented; the one loss was a bare "SQL" quoted when a full line about SQL existed, which
is the rule working as meant. The model's answers vary a little between runs even at temperature 0
(the first run offered 52 quotes, this one 49), so each figure is one run, not a fixed rate.
