// Stands in for Claude. Records what it was asked and returns a set reply.
export const claude = { calls: [], answer: null, delay: 0 };
class APIError extends Error { constructor(m, status) { super(m); this.status = status; this.name = this.constructor.name; } }
export default class Anthropic {
  static APIError = APIError;
  static RateLimitError = class RateLimitError extends APIError {};
  constructor(options) { claude.options = options; }
  messages = {
    create: async (params) => {
      claude.calls.push(params);
      if (claude.delay) await new Promise((r) => setTimeout(r, claude.delay));
      const a = typeof claude.answer === "function" ? claude.answer(params) : claude.answer;
      return a ?? { stop_reason: "end_turn", content: [{ type: "text", text: "Stand-in reply." }], usage: { input_tokens: 5, output_tokens: 4 } };
    },
  };
}
