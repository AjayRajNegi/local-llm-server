# Local Jev

A standalone local compatibility service that accepts a System One request and forwards it to a locally running Laya server.

It is intentionally independent of your application repository. It does not implement ErrorLab scoring, feedback selection, or the `EvaluationResult` domain mapping. Its job is to provide the local inference endpoint and preserve the Jev-like response returned by Laya.

## Requirements

- Bun 1.2+
- A running Laya server exposing `POST /v1/systemone` (default: `http://127.0.0.1:8000`)
- Optionally, a running llama.cpp `llama-server` exposing the OpenAI-compatible
  `POST /v1/chat/completions` (default: `http://127.0.0.1:8080`)

## Run

```bash
bun install
cp .env.example .env
bun run dev
```

The compatibility service listens on `http://127.0.0.1:8787`.

## Configuration

| Variable | Default | Description |
|---|---|---|
| `HOST` | `127.0.0.1` | Bind address |
| `PORT` | `8787` | Compatibility service port |
| `LAYA_BASE_URL` | `http://127.0.0.1:8000` | Laya server base URL |
| `LAYA_SYSTEM_ONE_PATH` | `/v1/systemone` | Laya inference path |
| `LAYA_API_KEY` | empty | Optional Bearer token sent to Laya |
| `LLAMA_BASE_URL` | `http://127.0.0.1:8080` | llama-server base URL |
| `LLAMA_CHAT_PATH` | `/v1/chat/completions` | llama-server chat completions path |
| `LLAMA_API_KEY` | empty | Optional Bearer token sent to llama-server |
| `LLAMA_MODEL` | empty | Model name sent to llama-server; required in router mode |
| `LLAMA_MAX_TOKENS` | `512` | Max tokens requested from llama-server |
| `LLAMA_ENABLE_THINKING` | `false` | Passed as `chat_template_kwargs.enable_thinking` |
| `JEV_API_KEY` | empty | Optional Bearer token required by this service |
| `REQUEST_TIMEOUT_MS` | `120000` | Upstream timeout |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error` |

For local development, leave `JEV_API_KEY` blank unless you want to enforce a token. If set, callers must send `Authorization: Bearer <JEV_API_KEY>`.

## Endpoints

### `GET /health`

Returns service health.

### `POST /v1/systemone`

Accepts a JSON object, forwards it unchanged to Laya's `/v1/systemone`, validates the minimum System One response shape, and returns the response while preserving extra fields.

Example smoke test:

```bash
curl http://127.0.0.1:8787/v1/systemone \
  -H 'content-type: application/json' \
  -d '{"state":{}}'
```

Use the actual request body expected by your Laya System One configuration; the minimal example above only checks connectivity if your server accepts it.

### `POST /v1/llama/systemone`

Sends a prompt to a locally running llama.cpp `llama-server` through the
OpenAI-compatible `/v1/chat/completions` API. The request is translated into a
single user message; the assistant's text is returned.

```bash
curl http://127.0.0.1:8787/v1/llama/systemone \
  -H 'content-type: application/json' \
  -d '{"prompt":"Explain photosynthesis in one sentence."}'
```

If llama-server runs in router mode (`llama serve`, `/models/load`), set
`LLAMA_MODEL` in `.env` or pass `model` in the request body. A per-request
`model` overrides `LLAMA_MODEL`. In single-model mode, omit both; the upstream
receives no `model` field.

Response:

```json
{
  "success": true,
  "text": "Plants convert light energy into chemical energy."
}
```

`LLAMA_ENABLE_THINKING=false` is intentional for Qwen3-family models; set it to
`true` if your model's chat template should emit `<think>` blocks. Both backends
share `REQUEST_TIMEOUT_MS`.

## Verification

```bash
bun test
bun run typecheck
```

## Important compatibility note

This first implementation uses the response shape observed in the local Laya setup: a JSON object containing `model` and `answers`, with optional `usage` and additional metadata. It preserves Laya's response instead of guessing at undocumented transformations. The llama-server path is a separate endpoint (`/v1/llama/systemone`) with its own minimal `{ success, text }` response, so the two backends do not share a response schema.

Before calling this a drop-in replacement for the hosted Jev API, compare a real hosted Jev request and response against the local Laya request and response. If their request envelopes differ, add the exact translation in `src/laya/adapter.ts`; if response fields differ, add explicit field mapping in `src/compatibility/jev-response.ts`. Do not infer those mappings from an illustrative sample alone.

## Privacy and logging

The service does not log request bodies, student answers, authorization headers, or model outputs. It logs request duration and upstream status only. Bind to `127.0.0.1` by default; do not expose this service to a public network without adding appropriate authentication and network controls.




curl -X POST http://127.0.0.1:9931/models/load \
  -H "Content-Type: application/json" \
  -d '{
    "model": "unsloth/Qwen3.5-4B-GGUF:Q4_K_M"
  }'

curl http://127.0.0.1:9931/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "unsloth/Qwen3.5-4B-GGUF:Q4_K_M",
    "messages": [
      {
        "role": "user",
        "content": "Hello! Introduce yourself."
      }
    ],
    "temperature": 0.7,
    "max_tokens": 512
  }'


  llama serve \
  --no-models-autoload \
  -ngl all \
  -c 32768 \
  --port 8080