import { describe, expect, it } from "vitest";
import { prepareHistory } from "./chat";

const turn = (role: "user" | "assistant", content = role) => ({ role, content });

describe("prepareHistory", () => {
  it("drops invalid items and leading assistant turns", () => {
    const out = prepareHistory([turn("assistant"), { role: "system", content: "x" }, turn("user"), turn("assistant")]);
    expect(out.map((m) => m.role)).toEqual(["user", "assistant"]);
  });

  it("keeps only the latest 15 turns and starts on a user turn", () => {
    const history = Array.from({ length: 30 }, (_, i) => turn(i % 2 === 0 ? "user" : "assistant", String(i)));
    const out = prepareHistory(history);
    expect(out.length).toBeLessThanOrEqual(15);
    expect(out[0].role).toBe("user");
    expect(out[out.length - 1].content).toBe("29");
  });

  it("truncates oversized items and ignores non-arrays", () => {
    expect(prepareHistory("nope")).toEqual([]);
    const [only] = prepareHistory([turn("user", "a".repeat(20000))]);
    expect(only.content.length).toBe(8000);
  });
});
