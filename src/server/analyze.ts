import { createServerFn } from "@tanstack/react-start";
import { AnalysisError, AnalyzeInput } from "#/lib/analyze";

/** Analyze a job description against a résumé. The logic (and its tests) live in src/lib/analyze.ts. */
export const analyzeFit = createServerFn({ method: "POST" })
	.validator(AnalyzeInput)
	.handler(async ({ data }) => {
		const [{ analyze }, { chooseAi, limitVisitor }, { friendlyAiError }] = await Promise.all([
			import("#/lib/analyze"),
			import("#/server/ai"),
			import("#/lib/guardrails"),
		]);
		try {
			const { ask, source } = chooseAi(data);
			// The recorded sample costs nothing, so only live answers count toward the limit.
			if (source.mode !== "recorded") await limitVisitor();
			return { ...(await analyze(data, ask)), source };
		} catch (error) {
			if (error instanceof AnalysisError) throw error;
			console.error("analyzeFit failed", error);
			throw new Error(friendlyAiError(error));
		}
	});

/** What the page gets back: the checked matches, the score, the advice and where the answer came from. */
export type FitResult = Awaited<ReturnType<typeof analyzeFit>>;
