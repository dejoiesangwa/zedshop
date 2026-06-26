import { Bell } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useNotifications } from "@/lib/notifications";
import { useT } from "@/lib/i18n";

export function NotificationBell({ userId }: { userId: string }) {
  const { t } = useT();
  const { items, unread, markAllRead, markRead } = useNotifications(userId);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative rounded-full p-2.5 hover:bg-muted transition-colors"
        aria-label={t("Notifications")}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-4 h-4 px-1 place-items-center rounded-full bg-accent text-[10px] font-bold text-accent-foreground">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-border bg-popover shadow-[var(--shadow-soft)] overflow-hidden animate-fade-up z-50">
          <div className="flex items-center justify-between p-3 border-b border-border">
            <p className="font-display font-semibold text-sm">{t("Notifications")}</p>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-xs text-primary hover:underline">{t("Mark all read")}</button>
            )}
          </div>
          <div className="max-h-96 overflow-auto">
            {items.length === 0 && (
              <p className="px-4 py-8 text-center text-xs text-muted-foreground">{t("You're all caught up.")}</p>
            )}
            {items.map((n) => {
              const inner = (
                <div className={`px-4 py-3 border-b border-border/60 hover:bg-muted ${!n.read ? "bg-primary/5" : ""}`}>
                  <p className="text-sm font-medium">{n.title}</p>
                  {n.body && <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{n.body}</p>}
                  <p className="mt-1 text-[10px] text-muted-foreground">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              );
              return n.link ? (
                <Link key={n.id} to={n.link} onClick={() => { markRead(n.id); setOpen(false); }} className="block">{inner}</Link>
              ) : (
                <button key={n.id} onClick={() => markRead(n.id)} className="block w-full text-left">{inner}</button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
