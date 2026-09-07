"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Send, Users, Workflow, LayoutDashboard } from "lucide-react";
import appConfig from "@/app.config";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const { t, lang } = useLang();
  const { campaigns, subscribers, automations } = useStore();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const navResults = useMemo(() => {
    const q = query.toLowerCase();
    return appConfig.navGroups
      .flatMap((g) => g.items)
      .filter((i) => !i.muted && t(i.label).toLowerCase().includes(q))
      .slice(0, 5)
      .map((i) => ({ kind: "nav" as const, label: t(i.label), href: i.href }));
  }, [query, t]);

  const campaignResults = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    return campaigns
      .filter((c) => c.name.toLowerCase().includes(q) || c.subject.toLowerCase().includes(q) || (c.message ?? "").toLowerCase().includes(q))
      .slice(0, 5)
      .map((c) => ({ kind: "campaign" as const, label: c.name, href: c.channel === "email" ? "/email" : c.channel === "sms" ? "/sms" : "/whatsapp" }));
  }, [query, campaigns]);

  const subscriberResults = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    return subscribers
      .filter((s) => s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q))
      .slice(0, 5)
      .map((s) => ({ kind: "subscriber" as const, label: `${s.name} · ${s.email}`, href: "/audience" }));
  }, [query, subscribers]);

  const automationResults = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    return automations
      .filter((a) => a.name[lang].toLowerCase().includes(q))
      .slice(0, 5)
      .map((a) => ({ kind: "automation" as const, label: a.name[lang], href: "/automations" }));
  }, [query, automations, lang]);

  const results = [...navResults, ...campaignResults, ...subscriberResults, ...automationResults];

  function go(href: string) {
    router.push(href);
    onClose();
  }

  if (!open) return null;

  const ICONS = { nav: LayoutDashboard, campaign: Send, subscriber: Users, automation: Workflow };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-black/40 p-4 pt-24" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === "tr" ? "Kampanya, müşteri, akış veya sayfa ara…" : "Search campaigns, customers, flows or pages…"}
            className="h-6 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
          />
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground hover:bg-muted">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto p-1.5">
          {query && results.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">{lang === "tr" ? "Sonuç yok." : "No results."}</p>
          )}
          {results.map((r, i) => {
            const Icon = ICONS[r.kind];
            return (
              <button
                key={`${r.kind}-${i}`}
                onClick={() => go(r.href)}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] transition-colors hover:bg-muted"
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{r.label}</span>
              </button>
            );
          })}
          {!query && (
            <p className="px-3 py-6 text-center text-xs text-muted-foreground">
              {lang === "tr" ? "Kampanya, müşteri, otomasyon veya sayfa adı yazmaya başla." : "Start typing a campaign, customer, automation or page name."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
