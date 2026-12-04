import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { toMarkdown } from "#/lib/report";
import type { FitResult } from "#/server/analyze";

/** Copies the whole result as Markdown, to paste into notes, an email or an issue. */
export function CopyMarkdown({ result }: { result: FitResult }) {
	const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
	return (
		<div className="flex flex-wrap items-center gap-3">
			<Button
				type="button"
				variant="outline"
				size="sm"
				className="rounded-full"
				onClick={async () => {
					try {
						await navigator.clipboard.writeText(toMarkdown(result));
						setStatus("copied");
					} catch {
						setStatus("failed");
					}
				}}
			>
				{status === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
				Copy as Markdown
			</Button>
			<p role="status" className="text-muted-foreground text-xs">
				{status === "copied" && "Copied: the score, every requirement and its evidence."}
				{status === "failed" &&
					"Your browser didn't allow copying. Select the results and copy them instead."}
			</p>
		</div>
	);
}
