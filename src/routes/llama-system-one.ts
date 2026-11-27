import { Router } from "express";
import { fromLlamaResponse, toLlamaRequest } from "../llama/adapter";
import { callLlama } from "../llama/client";
import { logger } from "../logger";
import { LlamaSystemOneRequestSchema } from "../schemas";
import { UpstreamError } from "../upstream-error";

export const llamaSystemOneRouter = Router();

llamaSystemOneRouter.post("/", async (req, res) => {
	const parsed = LlamaSystemOneRequestSchema.safeParse(req.body);
	if (!parsed.success) {
		res.status(400).json({
			success: false,
			errors: [
				{
					code: "invalid_request",
					message: "Expected a JSON object with a non-empty prompt string",
				},
			],
		});
		return;
	}

	const startedAt = performance.now();
	try {
		const upstream = await callLlama(toLlamaRequest(parsed.data));
		const response = fromLlamaResponse(upstream);
		logger.info("llama-server System One request completed", {
			durationMs: Math.round(performance.now() - startedAt),
		});
		res.status(200).json(response);
	} catch (error) {
		if (error instanceof UpstreamError) {
			res.status(error.statusCode).json({
				success: false,
				errors: [
					{
						code: "upstream_error",
						message: error.message,
						...(error.upstreamStatus
							? { upstreamStatus: error.upstreamStatus }
							: {}),
					},
				],
			});
			return;
		}
		logger.error("llama-server response adaptation failed", {
			message: error instanceof Error ? error.message : "Unknown error",
		});
		res.status(502).json({
			success: false,
			errors: [
				{
					code: "invalid_upstream_response",
					message: "llama-server returned an unexpected response",
				},
			],
		});
	}
});
