import { Router, Request, Response } from "express";
import { ClientModel } from "../models/Client";
import { routeToLLM } from "../services/llm/router";
import { buildClientData, loadAdvisorRules } from "../services/chatContext";
import { guestChatCap, guestPromptCap } from "../middleware/guestLimits";
import { llmRateLimit } from "../middleware/userRateLimit";
import { refundGuestQuota } from "../services/guestQuotaService";
import { GUEST_LIMITS } from "../constants/guest";
import { ChatMessage, Client } from "../types";
import { isNonEmptyString, isOptionalString } from "../validation/validators";
import { CHAT_MESSAGES, CLIENT_MESSAGES } from "../constants/messages";
import { recordUsage } from "../services/usageService";

const router = Router();

// Rolling chat window: only the latest N messages are sent to the LLM to keep
// token usage and input costs stable. This trims the in-memory payload only —
// the full history is never persisted server-side, so nothing is lost.
const CHAT_HISTORY_LIMIT = 15;

// Hard ceilings for every user (guests have a tighter prompt cap on top).
// The history arrives from the browser, so it is untrusted input like the
// message itself: without a bound, one request could stuff ~100KB of
// arbitrary "assistant" turns into the paid prompt.
const MAX_MESSAGE_CHARS = 4000;
const MAX_HISTORY_ITEM_CHARS = 8000;

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const m = value as Record<string, unknown>;
  return (m.role === "user" || m.role === "assistant") && typeof m.content === "string";
}

// Window the history and make it a valid conversation for both providers:
// keep the latest N turns, trim oversized items, and drop leading assistant
// turns (Claude requires the first message to come from the user — a window
// that starts mid-pair would otherwise fail the whole request).
// Exported for unit tests.
export function prepareHistory(raw: unknown): ChatMessage[] {
  const valid = Array.isArray(raw) ? raw.filter(isChatMessage) : [];
  const windowed = valid
    .slice(-CHAT_HISTORY_LIMIT)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_HISTORY_ITEM_CHARS) }));
  const firstUser = windowed.findIndex((m) => m.role === "user");
  return firstUser === -1 ? [] : windowed.slice(firstUser);
}

// llmRateLimit is the per-user burst guard for everyone. guestPromptCap
// (250 chars) runs before guestChatCap so an over-long prompt is rejected
// without spending one of the guest's demo messages; both guest checks are
// no-ops for regular users.
router.post("/", llmRateLimit, guestPromptCap, guestChatCap, async (req: Request, res: Response) => {
  const { clientId, message, chatHistory } = (req.body ?? {}) as Record<string, unknown>;

  if (!isNonEmptyString(message)) return res.status(400).json({ error: CHAT_MESSAGES.missingMessage });
  if (message.length > MAX_MESSAGE_CHARS) {
    return res.status(400).json({ error: CHAT_MESSAGES.messageTooLong });
  }
  if (!isOptionalString(clientId)) return res.status(400).json({ error: CHAT_MESSAGES.invalidClientId });

  const userId = req.user?.id ?? "";

  // Optional clientId scopes the chat to one client; otherwise query all of
  // THIS USER's clients. Everything is tenant-scoped by userId.
  let clients: Client[];
  try {
    if (clientId) {
      const client = await ClientModel.findOne({ id: clientId, userId });
      if (!client) return res.status(404).json({ error: CLIENT_MESSAGES.notFound });
      clients = [client];
    } else {
      clients = await ClientModel.find({ userId });
    }
  } catch (err) {
    console.error("[chat] failed to load clients:", err);
    return res.status(500).json({ error: CLIENT_MESSAGES.fetchFailed });
  }

  // Rolling window: dispatch only the latest CHAT_HISTORY_LIMIT messages.
  const windowedHistory = prepareHistory(chatHistory);

  const startedAt = Date.now();
  try {
    const { content, provider, model, usedFallback } = await routeToLLM("CHAT", {
      clientData: buildClientData(clients),
      chatHistory: windowedHistory,
      userMessage: message,
      advisorRules: await loadAdvisorRules(req.user?.username),
      // Output cap for guests — keeps demo replies (and cost) small.
      maxTokens: req.user?.isGuest ? GUEST_LIMITS.maxTokens : undefined,
    });

    // `llm` tells the client which model actually answered (fallbacks included).
    // Guests also get their remaining hourly quota (set by guestChatCap) —
    // the frontend badge's single source of truth.
    res.json({
      role: "assistant",
      content,
      llm: { provider, model, usedFallback },
      ...(req.user?.isGuest ? { remainingMessages: req.guestRemaining ?? 0 } : {}),
    });

    // Metadata only — no message text, no client data. Fire-and-forget.
    void recordUsage(req.user?.id ?? "", "chat", {
      provider,
      model,
      usedFallback,
      latencyMs: Date.now() - startedAt,
    });
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err);
    console.error("[chat] LLM request failed:", reason);
    // Mirror the extraction_done/extraction_failed pair so chat failure rate
    // is measurable. Metadata only, fire-and-forget.
    void recordUsage(req.user?.id ?? "", "chat_failed", { latencyMs: Date.now() - startedAt });
    // guestChatCap charged this message before the call. It produced no reply,
    // so give it back rather than spending part of the guest's demo budget on
    // our outage. Best-effort: a failed refund must not mask the 502.
    if (req.user?.isGuest) {
      await refundGuestQuota(req.user.id, "chat").catch((refundErr) =>
        console.error("[chat] quota refund failed:", refundErr)
      );
    }
    res.status(502).json({ error: CHAT_MESSAGES.requestFailed });
  }
});

// Clear Chat / New Topic: the backend holds no per-client chat state (history
// lives in the request payload), so "resetting" means handing the client a
// clean, empty history to continue with. Static client data (extractedData) is
// never touched here — a non-destructive acknowledgment, not a deletion.
router.post("/reset", async (req: Request, res: Response) => {
  const { clientId } = (req.body ?? {}) as Record<string, unknown>;
  if (!isOptionalString(clientId)) return res.status(400).json({ error: CHAT_MESSAGES.invalidClientId });

  let scopedClient: Client | null = null;
  if (clientId) {
    try {
      scopedClient = await ClientModel.findOne({ id: clientId, userId: req.user?.id ?? "" });
    } catch (err) {
      console.error("[chat] reset failed to load client:", err);
      return res.status(500).json({ error: CLIENT_MESSAGES.fetchFailed });
    }
    if (!scopedClient) return res.status(404).json({ error: CLIENT_MESSAGES.notFound });
  }

  const greeting = scopedClient
    ? CHAT_MESSAGES.greetingScoped(scopedClient.name)
    : CHAT_MESSAGES.greetingGlobal;

  console.log(`[chat] session reset for scope: ${clientId ?? "global"}`);

  res.json({ greeting });
});

export default router;
