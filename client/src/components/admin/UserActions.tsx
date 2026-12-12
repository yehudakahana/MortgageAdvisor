import { AdminUser } from "@/api/admin";
import { Button } from "@/components/ui/button";
import { ADMIN_TEXT } from "@/lib/strings";

export type UserAction = "edit" | "link" | "disable" | "enable" | "logout" | "delete";

interface UserActionsProps {
  user: AdminUser;
  currentUsername: string | null;
  onAction: (action: UserAction, user: AdminUser) => void;
}

// The per-user buttons, shared by the desktop table and the phone cards.
export default function UserActions({ user: u, currentUsername, onAction }: UserActionsProps) {
  const protectedUser = u.username === currentUsername || u.role === "superadmin";
  const btn = (action: UserAction, label: string, destructive = false) => (
    <Button size="sm" variant={destructive ? "destructive" : "outline"} onClick={() => onAction(action, u)}>
      {label}
    </Button>
  );
  return (
    <div className="flex flex-wrap gap-1.5">
      {btn("edit", ADMIN_TEXT.edit)}
      {u.status !== "disabled" && btn("link", ADMIN_TEXT.link)}
      {u.status === "active" && btn("logout", ADMIN_TEXT.logout)}
      {!protectedUser && u.status !== "disabled" && btn("disable", ADMIN_TEXT.disable)}
      {u.status === "disabled" && btn("enable", ADMIN_TEXT.enable)}
      {!protectedUser && btn("delete", ADMIN_TEXT.delete, true)}
    </div>
  );
}
