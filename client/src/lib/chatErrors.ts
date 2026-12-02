import { CHAT_TEXT } from "@/lib/strings";

// Maps a failed chat request to the text shown in the error bubble.
// - AbortError: the user pressed "stop".
// - TypeError: fetch never reached the server (network).
// - 400/429 with a Hebrew server message: guest caps, length limits, the
//   per-user rate limit - shown verbatim because they explain what to do.
export function chatErrorText(err: unknown): { content: string; quotaHit: boolean } {
  if (err instanceof DOMException && err.name === "AbortError") {
    return { content: CHAT_TEXT.stopped, quotaHit: false };
  }
  if (err instanceof TypeError) return { content: CHAT_TEXT.networkError, quotaHit: false };
  const status = (err as { status?: number }).status;
  if ((status === 429 || status === 400) && err instanceof Error && err.message) {
    // Only a guest's used-up demo quota zeroes the badge; a per-minute rate
    // limit (also 429) is temporary. The server marks the former with a code.
    const code = (err as { code?: string }).code;
    return { content: err.message, quotaHit: code === "guest_quota_exhausted" };
  }
  return { content: CHAT_TEXT.replyError, quotaHit: false };
}
