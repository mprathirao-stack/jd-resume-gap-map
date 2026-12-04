import { bindings, defineConfig } from "cf/config";

// The Cloudflare side of the app: its name, runtime settings and what it's connected to
// (bindings). `bun run cf-types` regenerates the TypeScript types after a change here.
export default defineConfig({
	worker: {
		name: "jd-resume-gap-map",
		compatibilityDate: "2025-09-02",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "@tanstack/react-start/server-entry",
		observability: { enabled: true },
		// The live demo's address (a Custom Domain on the mprathi.com zone; Cloudflare adds the DNS record).
		domains: ["gapmap.mprathi.com"],
		env: {
			// Workers AI: Cloudflare-hosted models. Runs remotely even in `bun run dev`.
			AI: bindings.ai(),
			// Per-visitor limit on live analyses (5 a minute; see src/lib/guardrails.ts). The namespace
			// is any number unique within the Cloudflare account. Also works offline in `bun run dev`.
			ANALYZE_LIMITER: bindings.rateLimit({ namespace: "4101", simple: { limit: 5, period: 60 } }),
			// Where the AI answers come from. Production uses Workers AI; `.dev.vars` overrides these
			// on a laptop (recorded sample, or an OpenAI-compatible server). See .dev.vars.example.
			AI_MODE: bindings.secret(),
			OPENAI_BASE_URL: bindings.secret(),
			OPENAI_MODEL: bindings.secret(),
			OPENAI_API_KEY: bindings.secret(),
		},
	},
});
