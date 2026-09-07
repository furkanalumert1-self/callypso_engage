"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, Menu } from "lucide-react";
import appConfig from "@/app.config";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";
import { formatRelative } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function Topbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();
  const { t, lang } = useLang();
  const { notifications, markNotificationsRead } = useStore();
  const [notifOpen, setNotifOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;
  const current =
    appConfig.nav.find((n) => pathname === n.href || pathname.startsWith(n.href + "/")) ??
    appConfig.navGroups.flatMap((g) => g.items).find((n) => pathname === n.href || pathname.startsWith(n.href + "/"));

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-4 border-b border-border bg-background/80 px-5 backdrop-blur lg:px-8">
      <button
        onClick={onMenuClick}
        aria-label={lang === "tr" ? "Menü" : "Menu"}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <span className="min-w-0 truncate font-display text-[15px] font-semibold tracking-tight md:hidden">
        {current ? t(current.label) : appConfig.name}
      </span>

      <div className="ml-auto flex items-center gap-1.5">
        <LanguageToggle className="mr-1" />
        <div className="relative">
          <button
            onClick={() => { setNotifOpen((v) => !v); if (!notifOpen) markNotificationsRead(); }}
            aria-label="Notifications"
            className="relative grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Bell className="h-[18px] w-[18px]" />
            {unread > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary ring-2 ring-background" />}
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-full z-30 mt-2 w-72 rounded-xl border border-border bg-card shadow-pop" onMouseLeave={() => setNotifOpen(false)}>
              <p className="label-mono border-b border-border px-3.5 py-2.5 text-muted-foreground">{lang === "tr" ? "Bildirimler" : "Notifications"}</p>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="px-3.5 py-6 text-center text-xs text-muted-foreground">{lang === "tr" ? "Henüz bildirim yok." : "No notifications yet."}</p>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className={cn("border-b border-border/60 px-3.5 py-2.5 text-[12.5px] last:border-0", !n.read && "bg-primary/[0.04]")}>
                      <p>{n.text}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">{formatRelative(n.at)}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
