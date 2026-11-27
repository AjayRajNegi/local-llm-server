import { config } from "../config";
import { LlamaChatResponseSchema } from "../schemas";

export type LlamaSystemOneRequest = {
	prompt: string;
};

export type LlamaChatRequest = {
	messages: Array<{ role: "user"; content: string }>;
	max_tokens: number;
	chat_template_kwargs: { enable_thinking: boolean };
};

/**
 * Translates a minimal System One request into an OpenAI-compatible chat
 * completion request for llama-server.
 */
export function toLlamaRequest(payload: LlamaSystemOneRequest): LlamaChatRequest {
	return {
		messages: [{ role: "user", content: payload.prompt }],
		max_tokens: config.LLAMA_MAX_TOKENS,
		// Qwen3-family models: disable <think> output by default.
		chat_template_kwargs: {
			enable_thinking: config.LLAMA_ENABLE_THINKING,
		},
	};
}

/**
 * Extracts the assistant text from a llama-server chat completion response.
 */
export function fromLlamaResponse(value: unknown): {
	success: true;
	text: string;
} {
	const parsed = LlamaChatResponseSchema.safeParse(value);
	if (!parsed.success) {
		throw new Error(
			"llama-server response did not contain a chat completion",
		);
	}
	const choice = parsed.data.choices[0];
	if (!choice) {
		throw new Error("llama-server response did not contain any choices");
	}
	return { success: true, text: choice.message.content };
}
