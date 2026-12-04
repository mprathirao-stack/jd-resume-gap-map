import { describe, expect, it } from "bun:test";
import {
	AiMode,
	answerModeFor,
	isSampleInput,
	makeOpenAiAsker,
	parseAiSettings,
	recordedAsker,
	workersAiRequest,
} from "./ai-providers";
import { AnalysisError, analyze } from "./analyze";
import { SAMPLE_ANSWERS } from "./sample-answers";
import { SAMPLE_EXPECTATIONS, SAMPLE_JOB, SAMPLE_RESUME } from "./samples";

const question = { system: "sys", user: "usr", name: "requirements", schema: { type: "object" } };

describe("parseAiSettings", () => {
	it("uses Workers AI when nothing is set (production)", () => {
		expect(parseAiSettings({})).toEqual({ AI_MODE: "workers-ai" });
	});

	it("needs a base URL and model for an OpenAI-compatible server", () => {
		expect(() => parseAiSettings({ AI_MODE: "openai" })).toThrow();
		expect(
			parseAiSettings({ AI_MODE: "openai", OPENAI_BASE_URL: "http://localhost:8000/v1", OPENAI_MODEL: "m" }),
		).toEqual({ AI_MODE: "openai", OPENAI_BASE_URL: "http://localhost:8000/v1", OPENAI_MODEL: "m" });
	});

	it("treats an empty value as unset", () => {
		expect(parseAiSettings({ AI_MODE: "", OPENAI_API_KEY: "" })).toEqual({ AI_MODE: "workers-ai" });
	});

	it("refuses an unknown mode", () => {
		expect(() => parseAiSettings({ AI_MODE: "magic" })).toThrow();
	});
});

describe("makeOpenAiAsker", () => {
	it("sends a JSON-schema chat request and returns the answer text", async () => {
		const calls: { url: string; init: RequestInit | undefined }[] = [];
		const ask = makeOpenAiAsker({
			baseUrl: "http://ai.test/v1/",
			model: "gemma",
			apiKey: "k",
			fetchFn: async (url, init) => {
				calls.push({ url: String(url), init });
				return Response.json({ choices: [{ message: { content: '{"ok":true}' } }] });
			},
		});
		expect(await ask(question)).toBe('{"ok":true}');
		expect(calls[0]?.url).toBe("http://ai.test/v1/chat/completions");
		const body = JSON.parse(String(calls[0]?.init?.body));
		expect(body.model).toBe("gemma");
		expect(body.response_format.json_schema.name).toBe("requirements");
		expect(new Headers(calls[0]?.init?.headers).get("authorization")).toBe("Bearer k");
	});

	it("fails clearly when the server answers with an error", async () => {
		const ask = makeOpenAiAsker({
			baseUrl: "http://ai.test/v1",
			model: "gemma",
			fetchFn: async () => new Response("model not loaded", { status: 404 }),
		});
		await expect(ask(question)).rejects.toThrow("404");
	});

	it("fails clearly when the answer isn't a chat completion", async () => {
		const ask = makeOpenAiAsker({
			baseUrl: "http://ai.test/v1",
			model: "gemma",
			fetchFn: async () => Response.json({ nope: true }),
		});
		await expect(ask(question)).rejects.toThrow();
	});
});

describe("the recorded sample", () => {
	const sample = { jobDescription: SAMPLE_JOB, resume: SAMPLE_RESUME };

	it("recognises the sample, even with extra spacing, and nothing else", () => {
		expect(isSampleInput(sample)).toBe(true);
		expect(isSampleInput({ ...sample, resume: `  ${SAMPLE_RESUME}\n` })).toBe(true);
		expect(isSampleInput({ ...sample, resume: `${SAMPLE_RESUME} Also Kubernetes.` })).toBe(false);
	});

	it("is always replayed, whatever AI is set up, so it's instant and costs no AI allowance", () => {
		for (const mode of AiMode.options) expect(answerModeFor(mode, sample)).toBe("recorded");
	});

	it("leaves anything else to the AI that's set up, and explains the offline copy's limit", () => {
		const own = { ...sample, resume: `${SAMPLE_RESUME} Also Kubernetes.` };
		expect(answerModeFor("workers-ai", own)).toBe("workers-ai");
		expect(answerModeFor("openai", own)).toBe("openai");
		expect(() => answerModeFor("recorded", own)).toThrow(/can only analyze the sample/);
	});

	it("answers only the questions it recorded", async () => {
		const ask = recordedAsker({ requirements: "{}" });
		expect(await ask(question)).toBe("{}");
		await expect(ask({ ...question, name: "matches" })).rejects.toThrow(AnalysisError);
	});

	it("replays through the real checks: all three ratings, every quote verified", async () => {
		const result = await analyze(sample, recordedAsker(SAMPLE_ANSWERS.answers));
		const ratings = new Set(result.matches.map((m) => m.rating));
		expect(ratings).toEqual(new Set(["covered", "partly", "gap"]));
		for (const m of result.matches) {
			if (m.rating !== "gap") expect(m.evidence).toBe("verified");
		}
		const gaps = result.matches
			.filter((m) => m.rating === "gap")
			.map((m) => m.text.toLowerCase())
			.join(" ");
		// The posting accepts "Iceberg or Delta Lake", so Delta Lake alone isn't a gap.
		for (const word of SAMPLE_EXPECTATIONS.gaps.filter((w) => w !== "delta lake"))
			expect(gaps).toContain(word);
		expect(result.coverage.score).toBeGreaterThan(0);
		expect(result.coverage.score).toBeLessThan(100);
	});
});

describe("workersAiRequest", () => {
	it("turns the model's thinking off, so the token budget goes to the JSON answer", () => {
		// Gemma 4 on Workers AI thinks by default: on the matching step it spent all 4,096 tokens
		// reasoning and returned an empty answer after ~90 s. With thinking off it answers in ~10 s.
		expect(workersAiRequest(question).chat_template_kwargs).toEqual({ enable_thinking: false });
	});

	it("keeps the shared request: messages, JSON-schema output and the token cap", () => {
		const req = workersAiRequest(question);
		expect(req.messages).toHaveLength(2);
		expect(req.response_format.json_schema.name).toBe("requirements");
		expect(req.max_tokens).toBe(4096);
	});
});
