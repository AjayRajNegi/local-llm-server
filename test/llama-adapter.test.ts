import { describe, expect, test } from "bun:test";
import { fromLlamaResponse, toLlamaRequest } from "../src/llama/adapter";

describe("toLlamaRequest", () => {
  test("maps a prompt to a chat completion request", () => {
    expect(
      toLlamaRequest({
        prompt: "Explain photosynthesis",
        model: "unsloth/Qwen3.5-4B-GGUF:Q4_K_M"
      })
    ).toEqual({
      model: "unsloth/Qwen3.5-4B-GGUF:Q4_K_M",
      messages: [{ role: "user", content: "Explain photosynthesis" }],
      max_tokens: 512,
      chat_template_kwargs: { enable_thinking: false }
    });
  });
});

describe("fromLlamaResponse", () => {
  test("extracts assistant text and preserves the success envelope", () => {
    const upstream = {
      id: "chatcmpl-1",
      model: "qwen3",
      choices: [
        {
          index: 0,
          message: { role: "assistant", content: "Plants convert light into energy." },
          finish_reason: "stop"
        }
      ],
      usage: { prompt_tokens: 12, completion_tokens: 8 }
    };
    expect(fromLlamaResponse(upstream)).toEqual({
      success: true,
      text: "Plants convert light into energy."
    });
  });

  test("rejects responses without choices", () => {
    expect(() => fromLlamaResponse({ choices: [] })).toThrow();
    expect(() => fromLlamaResponse({ model: "qwen3" })).toThrow();
  });
});
