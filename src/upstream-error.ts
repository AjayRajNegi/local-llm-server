export class UpstreamError extends Error {
	constructor(
		message: string,
		public readonly statusCode = 502,
		public readonly upstreamStatus?: number,
	) {
		super(message);
		this.name = "UpstreamError";
	}
}
