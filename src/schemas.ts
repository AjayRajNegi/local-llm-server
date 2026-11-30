import { z } from "zod";

/**
 * Deliberately permissive at the edge: the upstream Jev/Laya request schema
 * can evolve. We validate that the request is a JSON object, then forward it
 * without silently rewriting fields.
 */
export const JsonObjectSchema = z.record(z.string(), z.unknown());

export const LayaResponseSchema = z.object({
  model: z.string().optional(),
  answers: z.record(z.string(), z.unknown()).optional(),
  usage: z.unknown().optional()
}).passthrough();

/**
 * llama-server exposes an OpenAI-compatible chat completions API. Only the
 * fields this service actually consumes are validated; everything else is
 * preserved by the schema so callers can inspect it if needed.
 */
export const LlamaSystemOneRequestSchema = z.object({
  prompt: z.string().min(1),
  model: z.string().min(1).optional()
}).passthrough();

export const LlamaChatResponseSchema = z.object({
  choices: z.array(
    z.object({
      message: z.object({
        content: z.string()
      }).passthrough()
    }).passthrough()
  ).min(1)
}).passthrough();

export type JsonObject = z.infer<typeof JsonObjectSchema>;
