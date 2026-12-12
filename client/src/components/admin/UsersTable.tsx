import { AdminUser } from "@/api/admin";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ADMIN_TEXT } from "@/lib/strings";
import UserActions, { UserAction } from "./UserActions";
import { PaidUntil, StatusLabel, formatDate, isPaidExpired } from "./userDisplay";

export type { UserAction };

interface UsersTableProps {
  users: AdminUser[];
  currentUsername: string | null;
  onAction: (action: UserAction, user: AdminUser) => void;
}

const highlight = (u: AdminUser) => isPaidExpired(u) && u.status !== "disabled";

function Identity({ user: u }: { user: AdminUser }) {
  return (
    <div className="min-w-0">
      <div className="truncate font-medium" dir="ltr">{u.username}</div>
      {(u.name || u.email) && <div className="truncate text-xs text-muted-foreground">{u.name || u.email}</div>}
      {u.role === "superadmin" && <div className="text-xs text-brand">{ADMIN_TEXT.superadmin}</div>}
    </div>
  );
}

// A table on wide screens; on phones each user is a card so no column or
// button is cut off.
export default function UsersTable({ users, currentUsername, onAction }: UsersTableProps) {
  if (users.length === 0) return <p className="p-4 text-sm text-muted-foreground">{ADMIN_TEXT.empty}</p>;

  return (
    <>
      <ul className="space-y-3 md:hidden">
        {users.map((u) => (
          <li key={u.id} className={cn("space-y-3 rounded-xl border p-4", highlight(u) && "border-warning/40 bg-warning/10")}>
            <div className="flex items-start justify-between gap-3">
              <Identity user={u} />
              <StatusLabel status={u.status} />
            </div>
            <dl className="grid grid-cols-3 gap-2 text-xs">
              <div><dt className="text-muted-foreground">{ADMIN_TEXT.colPaidUntil}</dt><dd className="mt-0.5 text-sm"><PaidUntil user={u} /></dd></div>
              <div><dt className="text-muted-foreground">{ADMIN_TEXT.colUsage}</dt><dd className="mt-0.5 text-sm">{u.clientCount} / {u.documentCount}</dd></div>
              <div><dt className="text-muted-foreground">{ADMIN_TEXT.colLastLogin}</dt><dd className="mt-0.5 text-sm">{formatDate(u.lastLogin)}</dd></div>
            </dl>
            <UserActions user={u} currentUsername={currentUsername} onAction={onAction} />
          </li>
        ))}
      </ul>

      <Table className="max-md:hidden">
        <TableHeader>
          <TableRow>
            <TableHead>{ADMIN_TEXT.colUser}</TableHead>
            <TableHead>{ADMIN_TEXT.colStatus}</TableHead>
            <TableHead>{ADMIN_TEXT.colPaidUntil}</TableHead>
            <TableHead>{ADMIN_TEXT.colUsage}</TableHead>
            <TableHead>{ADMIN_TEXT.colLastLogin}</TableHead>
            <TableHead>{ADMIN_TEXT.colActions}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id} className={cn(highlight(u) && "bg-warning/10")}>
              <TableCell><Identity user={u} /></TableCell>
              <TableCell><StatusLabel status={u.status} /></TableCell>
              <TableCell><PaidUntil user={u} /></TableCell>
              <TableCell>{u.clientCount} / {u.documentCount}</TableCell>
              <TableCell>{formatDate(u.lastLogin)}</TableCell>
              <TableCell><UserActions user={u} currentUsername={currentUsername} onAction={onAction} /></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
}
