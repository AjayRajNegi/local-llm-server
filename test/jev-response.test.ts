import { describe, expect, test } from "bun:test";
import { toJevCompatibleResponse } from "../src/compatibility/jev-response";

describe("toJevCompatibleResponse", () => {
  test("preserves Jev-like answers and extra Laya metadata", () => {
    const input = {
      model: "laya-rl-agent",
      answers: {
        claim_match: { type: "noul", noul: 0.95 },
        evidence_quality: { type: "score", score: 1.05, confidence: 0.93 },
        reasoning_validity: { type: "score", score: 2, confidence: 0.94 },
        misconception: { type: "choice", choice: "none", confidence: 0.91 }
      },
      usage: { input_tokens: 426, output_tokens: 73 },
      routing: { provider: "llama.cpp" }
    };
    expect(toJevCompatibleResponse(input)).toEqual(input);
  });

  test("rejects responses without answers", () => {
    expect(() => toJevCompatibleResponse({ model: "x" })).toThrow();
  });
});
