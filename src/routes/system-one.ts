import { Router } from "express";
import { toJevCompatibleResponse } from "../compatibility/jev-response";
import { callLaya } from "../laya/client";
import { logger } from "../logger";
import { JsonObjectSchema } from "../schemas";
import { UpstreamError } from "../upstream-error";

export const systemOneRouter = Router();

systemOneRouter.post("/", async (req, res) => {
	const parsed = JsonObjectSchema.safeParse(req.body);
	if (!parsed.success) {
		res.status(400).json({
			success: false,
			errors: [
				{
					code: "invalid_request",
					message: "Expected a JSON object request body",
				},
			],
		});
		return;
	}

	const startedAt = performance.now();
	try {
		const upstream = await callLaya(parsed.data);
		const response = toJevCompatibleResponse(upstream);
		logger.info("System One request completed", {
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
		logger.error("System One response adaptation failed", {
			message: error instanceof Error ? error.message : "Unknown error",
		});
		res.status(502).json({
			success: false,
			errors: [
				{
					code: "invalid_upstream_response",
					message: "Laya returned an unexpected response",
				},
			],
		});
	}
});
