import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { API_MESSAGES } from "../constants/messages";

// Per-user throttle for the endpoints that spend LLM money (chat, validation,
// re-extraction). Guests already have persisted lifetime quotas; this is the
// ceiling for regular accounts, so a leaked token or a stuck client loop can't
// run up an unbounded provider bill. Keyed by the authenticated user (not the
// IP), so advisors sharing an office NAT don't throttle each other.
//
// In-memory store: a redeploy resets the window, which is fine for a burst
// guard. Generous enough that a human typing never hits it.
export const llmRateLimit = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id ?? ipKeyGenerator(req.ip ?? "unknown"),
  message: { error: API_MESSAGES.tooManyRequests },
});
