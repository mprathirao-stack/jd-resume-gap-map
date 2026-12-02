import { createServerFn } from "@tanstack/react-start";
import { AnalysisError, AnalyzeInput } from "#/lib/analyze";

/** Analyze a job description against a résumé. The logic (and its tests) live in src/lib/analyze.ts. */
export const analyzeFit = createServerFn({ method: "POST" })
	.validator(AnalyzeInput)
	.handler(async ({ data }) => {
		const [{ analyze }, { askWorkersAi }] = await Promise.all([
			import("#/lib/analyze"),
			import("#/server/ai"),
		]);
		try {
			return await analyze(data, askWorkersAi);
		} catch (error) {
			if (error instanceof AnalysisError) throw error;
			console.error("analyzeFit failed", error);
			throw new Error("The AI service isn't available right now. Please try again in a minute.");
		}
	});
