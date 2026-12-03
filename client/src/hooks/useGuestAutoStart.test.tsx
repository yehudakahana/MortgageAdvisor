import { StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { useGuestAutoStart } from "./useGuestAutoStart";

function Probe({ start }: { start: () => void }) {
  useGuestAutoStart(start);
  return null;
}

afterEach(() => window.history.replaceState(null, "", "/"));

describe("useGuestAutoStart", () => {
  it("starts the demo once and drops the flag from the URL", () => {
    window.history.replaceState(null, "", "/app/?guest=1&ref=landing#top");
    const start = vi.fn();
    render(<StrictMode><Probe start={start} /></StrictMode>);

    expect(start).toHaveBeenCalledTimes(1);
    expect(window.location.pathname + window.location.search + window.location.hash).toBe("/app/?ref=landing#top");
  });

  it("does nothing without the flag", () => {
    window.history.replaceState(null, "", "/app/");
    const start = vi.fn();
    render(<Probe start={start} />);
    expect(start).not.toHaveBeenCalled();
  });
});
