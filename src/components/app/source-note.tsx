import { Info } from "lucide-react";
import type { AiSource } from "#/server/ai";

/** Says where the AI's answers came from, so a recorded answer is never passed off as live. */
export function SourceNote({ source }: { source: AiSource }) {
	const text =
		source.mode === "recorded"
			? `Recorded answer: this replays the answer ${source.model} gave for the sample on ${source.recordedOn}. The quote checks and the score above still ran just now.`
			: `Live answer from ${source.model}. The quote checks and the score were worked out by the code.`;
	return (
		<p className="flex items-start gap-2 text-muted-foreground text-sm">
			<Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
			{text}
		</p>
	);
}
