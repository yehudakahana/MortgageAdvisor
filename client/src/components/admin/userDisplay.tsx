import { AdminUser } from "@/api/admin";
import { cn } from "@/lib/utils";
import { ADMIN_TEXT } from "@/lib/strings";

export const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("he-IL") : ADMIN_TEXT.never;

// Highlight only - nothing blocks a user automatically by date.
export const isPaidExpired = (u: AdminUser) => !!u.paidUntil && new Date(u.paidUntil).getTime() < Date.now();

const DOT: Record<string, string> = { active: "bg-success", invited: "bg-muted-foreground", disabled: "bg-destructive" };

// Status as a small dot + quiet text (design rule: no filled category badges).
export function StatusLabel({ status }: { status: AdminUser["status"] }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap text-sm", status === "disabled" && "text-destructive")}>
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", DOT[status])} />
      {ADMIN_TEXT.status[status]}
    </span>
  );
}

export function PaidUntil({ user }: { user: AdminUser }) {
  return (
    <>
      {user.paidUntil ? formatDate(user.paidUntil) : "-"}
      {isPaidExpired(user) && <span className="block text-xs font-medium text-warning">{ADMIN_TEXT.paidExpired}</span>}
    </>
  );
}
