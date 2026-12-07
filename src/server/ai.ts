import { env } from "cloudflare:workers";
import { getRequestHeader } from "@tanstack/react-start/server";
import {
	type AiMode,
	answerModeFor,
	answerText,
	isSampleInput,
	makeOpenAiAsker,
	parseAiSettings,
	recordedAsker,
	WORKERS_AI_MODEL,
	workersAiRequest,
} from "#/lib/ai-providers";
import type { AnalyzeInput, AskJson } from "#/lib/analyze";
import { checkRateLimit, visitorKey } from "#/lib/guardrails";
import { SAMPLE_ANSWERS } from "#/lib/sample-answers";

// Only import this file from inside a server function's handler (with `await import(...)`):
// it talks to Cloudflare and must not reach the browser bundle.

/** The Workers AI model (defined with the request it gets, so scripts can use it too). */
export const MODEL = WORKERS_AI_MODEL;

/** Ask Workers AI a question whose answer must be JSON in the given shape; returns the raw JSON text. */
const askWorkersAi: AskJson = async (question) =>
	answerText(await env.AI.run(MODEL, workersAiRequest(question)));

/** Where an analysis's answers came from, shown on the page so a recorded answer is never passed off as live. */
export type AiSource = { mode: AiMode; model: string; recordedOn?: string };

const recorded = (): { ask: AskJson; source: AiSource } => ({
	ask: recordedAsker(SAMPLE_ANSWERS.answers),
	source: { mode: "recorded", model: SAMPLE_ANSWERS.model, recordedOn: SAMPLE_ANSWERS.recordedOn },
});

/**
 * Pick the AI from the settings (`AI_MODE` in `.dev.vars`; unset in production means Workers AI).
 * The sample is always replayed (see `answerModeFor`), before the settings are even read.
 */
export function chooseAi(input: AnalyzeInput): { ask: AskJson; source: AiSource } {
	if (isSampleInput(input)) return recorded();
	const settings = parseAiSettings({
		AI_MODE: Reflect.get(env, "AI_MODE"),
		OPENAI_BASE_URL: Reflect.get(env, "OPENAI_BASE_URL"),
		OPENAI_MODEL: Reflect.get(env, "OPENAI_MODEL"),
		OPENAI_API_KEY: Reflect.get(env, "OPENAI_API_KEY"),
	});
	answerModeFor(settings.AI_MODE, input); // explains the offline copy's limit
	switch (settings.AI_MODE) {
		case "workers-ai":
			return { ask: askWorkersAi, source: { mode: "workers-ai", model: MODEL } };
		case "openai":
			return {
				ask: makeOpenAiAsker({
					baseUrl: settings.OPENAI_BASE_URL,
					model: settings.OPENAI_MODEL,
					apiKey: settings.OPENAI_API_KEY,
				}),
				source: { mode: "openai", model: settings.OPENAI_MODEL },
			};
		case "recorded":
			return recorded();
	}
}

/** Count a live analysis against this visitor's per-minute limit (Cloudflare's rate-limit binding). */
export async function limitVisitor(): Promise<void> {
	// Cloudflare sets CF-Connecting-IP itself, so a visitor can't fake it the way they could
	// X-Forwarded-For to dodge the limit.
	await checkRateLimit(env.ANALYZE_LIMITER, await visitorKey(getRequestHeader("cf-connecting-ip")));
}
