import { config } from "../config";
import { logger } from "../logger";
import { UpstreamError } from "../upstream-error";

/**
 * Calls an OpenAI-compatible llama-server endpoint.
 *
 * Errors are normalized the same way as the Laya client: 504 for timeouts,
 * 502 for connection failures and non-JSON responses, while preserving the
 * upstream HTTP status when there is one.
 */
export async function callLlama(
	payload: Record<string, unknown>,
): Promise<unknown> {
	const url = new URL(config.LLAMA_CHAT_PATH, config.LLAMA_BASE_URL);
	const headers: Record<string, string> = {
		"content-type": "application/json",
		accept: "application/json",
	};
	if (config.LLAMA_API_KEY)
		headers.authorization = `Bearer ${config.LLAMA_API_KEY}`;

	const controller = new AbortController();
	const timeout = setTimeout(
		() => controller.abort(),
		config.REQUEST_TIMEOUT_MS,
	);

	try {
		const response = await fetch(url, {
			method: "POST",
			headers,
			body: JSON.stringify(payload),
			signal: controller.signal,
		});

		const bodyText = await response.text();
		let body: unknown;
		try {
			body = bodyText.length ? JSON.parse(bodyText) : null;
		} catch {
			throw new UpstreamError(
				"llama-server returned a non-JSON response",
				502,
				response.status,
			);
		}

		if (!response.ok) {
			logger.warn("llama-server request failed", {
				upstreamStatus: response.status,
			});
			throw new UpstreamError(
				"llama-server inference request failed",
				502,
				response.status,
			);
		}
		return body;
	} catch (error) {
		if (error instanceof UpstreamError) throw error;
		if (error instanceof Error && error.name === "AbortError") {
			throw new UpstreamError("llama-server request timed out", 504);
		}
		throw new UpstreamError("Could not connect to llama-server", 502);
	} finally {
		clearTimeout(timeout);
	}
}
