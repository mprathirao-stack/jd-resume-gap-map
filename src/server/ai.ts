import { env } from "cloudflare:workers";
import { z } from "zod";
import type { AskJson } from "#/lib/analyze";

// Only import this file from inside a server function's handler (with `await import(...)`):
// it talks to Cloudflare and must not reach the browser bundle.

/** Cloudflare-hosted open model (Gemma 4, Apache-2.0) with JSON-schema output. */
export const MODEL = "@cf/google/gemma-4-26b-a4b-it";

/** The part of a chat-completions answer we use. Checked like any outside input. */
const ChatAnswer = z.object({
	choices: z
		.array(
			z.object({ message: z.object({ content: z.union([z.string(), z.record(z.string(), z.unknown())]) }) }),
		)
		.min(1),
});

/** Ask Workers AI a question whose answer must be JSON in the given shape; returns the raw JSON text. */
export const askWorkersAi: AskJson = async ({ system, user, name, schema }) => {
	const raw: unknown = await env.AI.run(MODEL, {
		messages: [
			{ role: "system", content: system },
			{ role: "user", content: user },
		],
		response_format: { type: "json_schema", json_schema: { name, schema, strict: true } },
		max_tokens: 4096,
		temperature: 0,
	});
	const content = ChatAnswer.parse(raw).choices[0]?.message.content;
	if (content === undefined) throw new Error("Workers AI returned no choices");
	return typeof content === "string" ? content : JSON.stringify(content);
};
