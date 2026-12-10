import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { AnalyzeForm } from "#/components/app/analyze-form";
import { HowItWorks } from "#/components/app/how-it-works";
import { Results } from "#/components/app/results";
import { ResultsSkeleton } from "#/components/app/results-skeleton";
import { Eyebrow } from "#/components/site/eyebrow";
import { analyzeFit, type FitResult } from "#/server/analyze";

export const Route = createFileRoute("/")({
	head: () => ({ meta: [{ title: "JD to Résumé Gap Map" }] }),
	component: Home,
});

type State =
	| { status: "idle" }
	| { status: "pending" }
	| { status: "error"; message: string }
	| { status: "done"; result: FitResult };

function Home() {
	const analyze = useServerFn(analyzeFit);
	const [state, setState] = useState<State>({ status: "idle" });

	return (
		<div className="mx-auto max-w-6xl space-y-12 px-6 py-14 md:py-20">
			<header className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
				<div>
					<Eyebrow>Job description and résumé check</Eyebrow>
					<h1 className="mt-4 text-balance font-display font-semibold text-4xl leading-[1.05] tracking-tight md:text-5xl lg:text-[3.5rem]">
						See what a job asks for and where the résumé shows it
					</h1>
					<p className="mt-5 max-w-2xl text-lg text-muted-foreground leading-relaxed md:text-xl">
						An AI lists the posting's requirements and suggests a match for each. Then the code checks that
						every quote really is in the résumé, and scores the fit itself.
					</p>
				</div>
				<div aria-hidden="true" className="relative hidden lg:block">
					<div className="absolute inset-6 rounded-full bg-brand/15 blur-3xl" />
					<img
						src="/page-highlighting.webp"
						alt=""
						width={600}
						height={421}
						className="relative w-full rounded-[2rem] bg-white p-4 shadow-brand/15 shadow-xl"
					/>
				</div>
				<div className="lg:col-span-2 lg:max-w-3xl">
					<HowItWorks />
				</div>
			</header>

			<AnalyzeForm
				pending={state.status === "pending"}
				onAnalyze={async (input) => {
					setState({ status: "pending" });
					try {
						setState({ status: "done", result: await analyze({ data: input }) });
					} catch (error) {
						setState({
							status: "error",
							message: error instanceof Error ? error.message : "Something went wrong. Please try again.",
						});
					}
				}}
			/>

			<div aria-live="polite">
				{state.status === "pending" && (
					<>
						<p className="sr-only">Analyzing. This can take up to a minute.</p>
						<ResultsSkeleton />
					</>
				)}
				{state.status === "error" && (
					<div role="alert" className="rounded-3xl border border-destructive/40 bg-destructive/5 p-6">
						<p className="font-semibold">The analysis didn't finish</p>
						<p className="mt-1 text-muted-foreground text-sm">{state.message}</p>
					</div>
				)}
				{state.status === "done" && <Results result={state.result} />}
			</div>
		</div>
	);
}
