import { FileUp, LoaderCircle } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "#/components/ui/button";
import { checkPdfFile, PdfError, pdfToText } from "#/lib/pdf";

/**
 * "Upload a PDF": reads the résumé's text in the browser and hands it over. The file itself is
 * never sent anywhere.
 */
export function PdfUpload({ onText, disabled }: { onText: (text: string) => void; disabled?: boolean }) {
	const inputId = useId();
	const input = useRef<HTMLInputElement>(null);
	const [reading, setReading] = useState(false);
	const [status, setStatus] = useState<{ kind: "ok" | "error"; message: string } | null>(null);

	async function read(file: File) {
		const problem = checkPdfFile(file);
		if (problem) {
			setStatus({ kind: "error", message: problem });
			return;
		}
		setReading(true);
		setStatus(null);
		try {
			const { text, pages } = await pdfToText(new Uint8Array(await file.arrayBuffer()));
			onText(text);
			setStatus({
				kind: "ok",
				message: `Read ${pages} ${pages === 1 ? "page" : "pages"} from ${file.name}. Check the text before analyzing: PDFs sometimes jumble columns.`,
			});
		} catch (error) {
			if (!(error instanceof PdfError)) console.error("Reading the PDF failed", error);
			setStatus({
				kind: "error",
				message:
					error instanceof PdfError ? error.message : "That PDF couldn't be read. Try pasting the text.",
			});
		} finally {
			setReading(false);
		}
	}

	return (
		<div className="flex flex-col items-end gap-1">
			<input
				ref={input}
				id={inputId}
				type="file"
				accept="application/pdf,.pdf"
				className="sr-only"
				tabIndex={-1}
				aria-label="Résumé PDF"
				disabled={disabled || reading}
				onChange={async (e) => {
					const file = e.target.files?.[0];
					e.target.value = ""; // choosing the same file again still triggers a read
					if (file) await read(file);
				}}
			/>
			<Button
				type="button"
				variant="outline"
				size="sm"
				className="rounded-full"
				disabled={disabled || reading}
				onClick={() => input.current?.click()}
			>
				{reading ? (
					<LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />
				) : (
					<FileUp aria-hidden="true" />
				)}
				{reading ? "Reading the PDF…" : "Upload a PDF"}
			</Button>
			{status && (
				<p
					role={status.kind === "error" ? "alert" : "status"}
					className={
						status.kind === "error"
							? "text-right text-destructive text-xs"
							: "text-right text-muted-foreground text-xs"
					}
				>
					{status.message}
				</p>
			)}
		</div>
	);
}
