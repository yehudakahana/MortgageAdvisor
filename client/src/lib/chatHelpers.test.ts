import { describe, expect, it } from "vitest";
import { chatErrorText } from "./chatErrors";
import { tokenExpiryMs } from "./jwt";
import { clearAllChats, loadChat, saveChat } from "./chatStorage";
import { CHAT_TEXT } from "./strings";

describe("chatErrorText", () => {
  it("maps a user abort to the 'stopped' note", () => {
    expect(chatErrorText(new DOMException("aborted", "AbortError")).content).toBe(CHAT_TEXT.stopped);
  });

  it("shows server Hebrew messages for 400/429 and flags only guest quota exhaustion", () => {
    const quota = Object.assign(new Error("הגעתם למגבלת 20 ההודעות של ההדגמה."), {
      status: 429,
      code: "guest_quota_exhausted",
    });
    const burst = Object.assign(new Error("יותר מדי בקשות בזמן קצר"), { status: 429 });
    expect(chatErrorText(quota)).toEqual({ content: quota.message, quotaHit: true });
    expect(chatErrorText(burst).quotaHit).toBe(false);
  });

  it("falls back to generic texts", () => {
    expect(chatErrorText(new TypeError("fetch failed")).content).toBe(CHAT_TEXT.networkError);
    expect(chatErrorText(Object.assign(new Error("x"), { status: 502 })).content).toBe(CHAT_TEXT.replyError);
  });
});

describe("tokenExpiryMs", () => {
  it("reads exp from a JWT payload and tolerates garbage", () => {
    const payload = btoa(JSON.stringify({ exp: 2000000000 })).replace(/=+$/, "");
    expect(tokenExpiryMs(`h.${payload}.s`)).toBe(2000000000 * 1000);
    expect(tokenExpiryMs("not-a-jwt")).toBeNull();
    expect(tokenExpiryMs(null)).toBeNull();
  });
});

describe("chatStorage", () => {
  const convo = {
    messages: [
      { role: "assistant" as const, content: "שלום" },
      { role: "user" as const, content: "שאלה" },
    ],
    history: [],
  };

  it("restores a conversation per scope and wipes all on logout", () => {
    saveChat("client-1", convo);
    expect(loadChat("client-1")?.messages).toHaveLength(2);
    expect(loadChat("other")).toBeNull();
    clearAllChats();
    expect(loadChat("client-1")).toBeNull();
  });

  it("ignores a lone greeting and corrupt data", () => {
    saveChat("a", { messages: [convo.messages[0]], history: [] });
    expect(loadChat("a")).toBeNull();
    sessionStorage.setItem("kay_chat:b", "{broken");
    expect(loadChat("b")).toBeNull();
  });
});
