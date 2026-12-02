import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TourView from "./TourView";
import { HELP_TEXT } from "@/lib/strings";

const guide = {
  title: "סיור",
  steps: [
    { image: "/a.png", title: "צעד ראשון", text: "א" },
    { image: "/b.png", title: "צעד שני", text: "ב" },
  ],
};

describe("TourView", () => {
  it("moves with buttons and RTL arrow keys, and finishes on the last step", () => {
    const onDone = vi.fn();
    render(<TourView guide={guide} onDone={onDone} />);
    expect(screen.getByText("צעד ראשון")).toBeTruthy();

    fireEvent.keyDown(window, { key: "ArrowLeft" }); // RTL: ← is "next"
    expect(screen.getByText("צעד שני")).toBeTruthy();
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("צעד ראשון")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: HELP_TEXT.next }));
    fireEvent.click(screen.getByRole("button", { name: HELP_TEXT.finish }));
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("jumps straight to a step from the progress dots", () => {
    render(<TourView guide={guide} onDone={() => {}} />);
    fireEvent.click(screen.getByRole("tab", { name: HELP_TEXT.goToStep(2) }));
    expect(screen.getByText("צעד שני")).toBeTruthy();
  });
});
