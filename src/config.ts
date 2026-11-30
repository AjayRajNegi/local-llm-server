import { z } from "zod";

const EnvSchema = z.object({
	HOST: z.string().default("127.0.0.1"),
	PORT: z.coerce.number().int().positive().default(8787),
	LAYA_BASE_URL: z.string().url().default("http://127.0.0.1:8000"),
	LAYA_SYSTEM_ONE_PATH: z.string().default("/v1/systemone"),
	LAYA_API_KEY: z.string().optional().default(""),
	LLAMA_BASE_URL: z.string().url().default("http://127.0.0.1:8080"),
	LLAMA_CHAT_PATH: z.string().default("/v1/chat/completions"),
	LLAMA_API_KEY: z.string().optional().default(""),
	LLAMA_MODEL: z.string().optional().default(""),
	LLAMA_MAX_TOKENS: z.coerce.number().int().positive().default(512),
	LLAMA_ENABLE_THINKING: z
		.enum(["true", "false"])
		.default("false")
		.transform((value) => value === "true"),
	JEV_API_KEY: z.string().optional().default(""),
	REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(120000),
	LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export const config = EnvSchema.parse(process.env);
