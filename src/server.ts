import { timingSafeEqual } from "node:crypto";
import cors from "cors";
import express from "express";
import { config } from "./config";
import { logger } from "./logger";
import { llamaSystemOneRouter } from "./routes/llama-system-one";
import { systemOneRouter } from "./routes/system-one";

const app = express();
app.disable("x-powered-by");
app.use(cors());
app.use(express.json({ limit: "1mb" }));

function safeEqual(a: string, b: string): boolean {
	const left = Buffer.from(a);
	const right = Buffer.from(b);
	return left.length === right.length && timingSafeEqual(left, right);
}

app.use((req, res, next) => {
	if (!config.JEV_API_KEY) return next();
	const authorization = req.header("authorization") ?? "";
	const supplied = authorization.startsWith("Bearer ")
		? authorization.slice(7)
		: "";
	if (!safeEqual(supplied, config.JEV_API_KEY)) {
		res.status(401).json({
			success: false,
			errors: [{ code: "unauthorized", message: "Invalid API credentials" }],
		});
		return;
	}
	next();
});

app.get("/health", (_req, res) => {
	res.json({ status: "ok", service: "local-jev" });
});

app.use("/v1/systemone", systemOneRouter);
app.use("/v1/llama/systemone", llamaSystemOneRouter);
app.use((req, res) => {
	res.status(404).json({
		success: false,
		errors: [
			{ code: "not_found", message: `No route for ${req.method} ${req.path}` },
		],
	});
});

app.listen(config.PORT, config.HOST, () => {
	logger.info("Local Jev compatibility service listening", {
		host: config.HOST,
		port: config.PORT,
		// layaBaseUrl: config.LAYA_BASE_URL,
		// layaPath: config.LAYA_SYSTEM_ONE_PATH,
		llamaBaseUrl: config.LLAMA_BASE_URL,
		llamaChatPath: config.LLAMA_CHAT_PATH,
	});
});
