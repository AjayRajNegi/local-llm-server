import { config } from "../config";
import { logger } from "../logger";
import { UpstreamError } from "../upstream-error";

export async function callLaya(
	payload: Record<string, unknown>,
): Promise<unknown> {
	const url = new URL(config.LAYA_SYSTEM_ONE_PATH, config.LAYA_BASE_URL);
	const headers: Record<string, string> = {
		"content-type": "application/json",
		accept: "application/json",
	};
	if (config.LAYA_API_KEY)
		headers.authorization = `Bearer ${config.LAYA_API_KEY}`;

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
				"Laya returned a non-JSON response",
				502,
				response.status,
			);
		}

		if (!response.ok) {
			logger.warn("Laya request failed", { upstreamStatus: response.status });
			throw new UpstreamError(
				"Laya inference request failed",
				502,
				response.status,
			);
		}
		return body;
	} catch (error) {
		if (error instanceof UpstreamError) throw error;
		if (error instanceof Error && error.name === "AbortError") {
			throw new UpstreamError("Laya request timed out", 504);
		}
		throw new UpstreamError("Could not connect to Laya", 502);
	} finally {
		clearTimeout(timeout);
	}
}
