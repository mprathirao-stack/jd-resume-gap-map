import { LoaderCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { AnalyzeInput } from "#/lib/analyze";
import { SAMPLE_JOB, SAMPLE_RESUME } from "#/lib/samples";
import { PdfUpload } from "./pdf-upload";
import { TextField } from "./text-field";

const MAX = 20_000;

/** The two text boxes, the sample and clear buttons, and Analyze. Checks the input before sending. */
export function AnalyzeForm({
	pending,
	onAnalyze,
}: {
	pending: boolean;
	onAnalyze: (input: AnalyzeInput) => void;
}) {
	const [jobDescription, setJobDescription] = useState("");
	const [resume, setResume] = useState("");
	const [error, setError] = useState<string | null>(null);

	return (
		<form
			noValidate
			className="space-y-5"
			onSubmit={(e) => {
				e.preventDefault();
				const parsed = AnalyzeInput.safeParse({ jobDescription, resume });
				if (!parsed.success) {
					setError(parsed.error.issues[0]?.message ?? "Check both boxes and try again.");
					return;
				}
				setError(null);
				onAnalyze(parsed.data);
			}}
		>
			<div className="grid gap-6 lg:grid-cols-2">
				<TextField
					label="Job description"
					hint="The whole posting: responsibilities and qualifications."
					value={jobDescription}
					onChange={setJobDescription}
					max={MAX}
					placeholder="Paste the job posting here…"
				/>
				<TextField
					label="Résumé"
					hint="Paste it, or upload a PDF: it's read in your browser. Nothing is saved."
					value={resume}
					onChange={setResume}
					max={MAX}
					placeholder="Paste the résumé here…"
					action={
						<PdfUpload
							disabled={pending}
							onText={(text) => {
								setResume(text);
								setError(null);
							}}
						/>
					}
				/>
			</div>

			{error && (
				<p role="alert" className="text-destructive text-sm">
					{error}
				</p>
			)}

			<div className="flex flex-wrap items-center gap-3">
				<Button type="submit" size="lg" className="rounded-full" disabled={pending}>
					{pending ? (
						<LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
					) : (
						<Sparkles aria-hidden="true" />
					)}
					{pending ? "Analyzing…" : "Analyze the fit"}
				</Button>
				<Button
					type="button"
					variant="outline"
					size="lg"
					className="rounded-full"
					disabled={pending}
					onClick={() => {
						setJobDescription(SAMPLE_JOB);
						setResume(SAMPLE_RESUME);
						setError(null);
					}}
				>
					Try the sample
				</Button>
				<Button
					type="button"
					variant="ghost"
					size="lg"
					className="rounded-full"
					disabled={pending || (jobDescription === "" && resume === "")}
					onClick={() => {
						setJobDescription("");
						setResume("");
						setError(null);
					}}
				>
					Clear
				</Button>
				<p className="text-muted-foreground text-xs">
					The sample is fictional: a made-up person applying to a made-up insurer.
				</p>
			</div>
		</form>
	);
}
