import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Settings } from "lucide-react";
import HeaderActionsSheet from "./HeaderActionsSheet";
import { APP_TEXT } from "@/lib/strings";

function Harness({ onSettings }: { onSettings: () => void }) {
  const [open, setOpen] = useState(true);
  return (
    <HeaderActionsSheet
      open={open}
      onOpenChange={setOpen}
      actions={[{ label: "הגדרות", icon: Settings, onClick: onSettings }]}
      username="testuser"
      isGuest={false}
    />
  );
}

describe("HeaderActionsSheet", () => {
  it("closes first, then runs the chosen action", async () => {
    const onSettings = vi.fn();
    render(<Harness onSettings={onSettings} />);
    expect(screen.getByText(APP_TEXT.signedInAs("testuser"))).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "הגדרות" }));

    await waitFor(() => expect(onSettings).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
