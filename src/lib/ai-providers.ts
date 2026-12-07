import { z } from "zod";
import { AnalysisError, type AnalyzeInput, type AskJson } from "./analyze";
import { SAMPLE_JOB, SAMPLE_RESUME } from "./samples";

/**
 * Where the AI answers come from:
 * - workers-ai: Cloudflare Workers AI (production; needs a Cloudflare login in `bun run dev`)
 * - openai: any OpenAI-compatible server, such as a local vLLM or Ollama running the same model
 * - recorded: replays an answer recorded for the sample, so the app runs with no AI at all
 */
export const AiMode = z.enum(["workers-ai", "openai", "recorded"]);
export type AiMode = z.infer<typeof AiMode>;

/** An empty value in `.dev.vars` means "not set". */
const optional = <T extends z.ZodType>(schema: T) =>
	z.preprocess((v) => (v === "" ? undefined : v), schema.optional());

const AiSettings = z.discriminatedUnion("AI_MODE", [
	z.object({ AI_MODE: z.literal("workers-ai") }),
	z.object({
		AI_MODE: z.literal("openai"),
		OPENAI_BASE_URL: z.url(),
		OPENAI_MODEL: z.string().min(1),
		OPENAI_API_KEY: optional(z.string()),
	}),
	z.object({ AI_MODE: z.literal("recorded") }),
]);
export type AiSettings = z.infer<typeof AiSettings>;

/** Read the AI settings from the environment; an unset mode means Workers AI. */
export function parseAiSettings(raw: Record<string, unknown>): AiSettings {
	const mode = raw.AI_MODE === "" || raw.AI_MODE === undefined ? "workers-ai" : raw.AI_MODE;
	return AiSettings.parse({ ...raw, AI_MODE: mode });
}

/** The part of a chat-completions answer we use. Checked like any outside input. */
export const ChatAnswer = z.object({
	choices: z
		.array(
			z.object({ message: z.object({ content: z.union([z.string(), z.record(z.string(), z.unknown())]) }) }),
		)
		.min(1),
});

/** The text of the first choice; JSON objects (some servers return them parsed) become text again. */
export function answerText(raw: unknown): string {
	const content = ChatAnswer.parse(raw).choices[0]?.message.content;
	if (content === undefined) throw new Error("The AI returned no choices.");
	return typeof content === "string" ? content : JSON.stringify(content);
}

/** The request body both providers send: a system and user message, JSON-schema output, no randomness. */
export function chatRequest({ system, user, name, schema }: Parameters<AskJson>[0]) {
	return {
		messages: [
			{ role: "system" as const, content: system },
			{ role: "user" as const, content: user },
		],
		response_format: { type: "json_schema" as const, json_schema: { name, schema, strict: true } },
		max_tokens: 4096,
		temperature: 0,
	};
}

/** Cloudflare-hosted open model (Gemma 4, Apache-2.0) with JSON-schema output. */
export const WORKERS_AI_MODEL = "@cf/google/gemma-4-26b-a4b-it";

/**
 * The Workers AI request: the shared one, with the model's thinking turned off. Gemma 4 thinks by
 * default and spent the whole token budget reasoning, leaving no answer; this task needs none (D14).
 */
export function workersAiRequest(question: Parameters<AskJson>[0]) {
	return { ...chatRequest(question), chat_template_kwargs: { enable_thinking: false } };
}

/** Ask an OpenAI-compatible server (`POST {baseUrl}/chat/completions`). */
export function makeOpenAiAsker(options: {
	baseUrl: string;
	model: string;
	apiKey?: string;
	fetchFn?: (url: string, init?: RequestInit) => Promise<Response>;
}): AskJson {
	const fetchFn = options.fetchFn ?? fetch;
	const url = `${options.baseUrl.replace(/\/+$/, "")}/chat/completions`;
	return async (question) => {
		const headers = new Headers({ "Content-Type": "application/json" });
		if (options.apiKey) headers.set("Authorization", `Bearer ${options.apiKey}`);
		const res = await fetchFn(url, {
			method: "POST",
			headers,
			body: JSON.stringify({ model: options.model, ...chatRequest(question) }),
		});
		if (!res.ok) {
			throw new Error(`The AI server answered ${res.status}: ${(await res.text()).slice(0, 200)}`);
		}
		return answerText(await res.json());
	};
}

/** True when the input is the built-in sample (spacing at the ends ignored). */
export function isSampleInput(input: AnalyzeInput): boolean {
	return input.jobDescription.trim() === SAMPLE_JOB.trim() && input.resume.trim() === SAMPLE_RESUME.trim();
}

/**
 * Which source answers this input. The built-in sample is always replayed from its recording, in
 * every mode: it's instant, costs no AI allowance, and still works when the live AI is down or the
 * day's allowance is used up. Anything else goes to the AI that's set up.
 */
export function answerModeFor(mode: AiMode, input: AnalyzeInput): AiMode {
	if (isSampleInput(input)) return "recorded";
	if (mode === "recorded") {
		throw new AnalysisError(
			"This copy runs offline, so it can only analyze the sample. Click “Try the sample”, or connect an AI (see the README).",
		);
	}
	return mode;
}

/** Answer each question with the answer recorded under its name. */
export function recordedAsker(answers: Record<string, string>): AskJson {
	return async ({ name }) => {
		const answer = answers[name];
		if (answer === undefined) {
			throw new AnalysisError("This offline demo has no recorded answer for that question.");
		}
		return answer;
	};
}
