# Decision log

**D1. The AI reads, the code judges.** Workers AI (Gemma 4, an open model) turns the posting into
a list of requirements and proposes a rating and a quote for each. Everything that decides the
outcome (is the quote real, what is the score, what goes on the advice list) is plain code with
tests. Trade-off: two model calls per analysis instead of one, and the prompts must ask for
exact quotes.

**D2. Every quote is checked against the résumé.** `verifyQuote` compares the quote with the
résumé after evening out case, spacing, bullet characters and dash and quote-mark styles, and
refuses quotes under 8 characters (a lone "SQL" proves little). A "covered" or "partly" rating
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
plain message. Trade-off: very long postings get cut short, and the limit is counted per Cloudflare
location, so it is a brake, not an exact quota.

**D7. The AI is passed in as a function.** `analyze` takes an `ask` function rather than calling
Cloudflare directly, so tests run the full analysis with a fake AI in milliseconds and without a
Cloudflare account. Trade-off: the real model's behaviour is not covered by the unit tests; that
needs a run against the live model.

**D8. Synthetic sample only.** The "Try a sample" résumé and posting are fictional, and a test
keeps them useful: every expected evidence line is in the résumé and every planned gap is absent.
Trade-off: a real posting is messier than the sample.

**D9. Browser tests stay local for now.** The dev server connects to Workers AI on Cloudflare, so
starting it needs a Cloudflare login. CI runs lint, types, unit tests and a production build;
browser tests run locally. Trade-off: the page isn't checked in a browser on every push until a
test-only setup without the AI binding is added.

**D10. Three ways to get the AI's answers (`AI_MODE`).** Workers AI in production; any
OpenAI-compatible server (for example a local vLLM or Ollama serving the same open Gemma 4 model)
for development; and a recorded answer for the built-in sample, replayed through the same
verification and scoring code. The dev server only opens its connection to Cloudflare in Workers AI
mode, so a fresh clone runs in a minute with no account, and CI runs the browser tests with no AI.
The page always says which source answered, so a replay is never passed off as live. Trade-off: the
recorded mode can analyze only the sample, and `scripts/record-sample.ts` has to be re-run if the
prompts change.
