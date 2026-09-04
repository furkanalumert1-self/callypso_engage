"use client";

import { useState } from "react";
import { Search, Plus, Users, ArrowUpRight, UserPlus, Filter, MessageCircle, MessageSquare, ShieldCheck, ShieldOff } from "lucide-react";
import { AreaChart, SegmentedBar } from "@/components/app/charts";
import { Customer360 } from "@/components/app/customer-360";
import { useLang } from "@/components/i18n/language-provider";
import { cn, formatCompact, formatDate, initials } from "@/lib/utils";
import {
  lists,
  segments,
  subscribers,
  audienceMeta,
  growth,
  growthMeta,
  type Subscriber,
} from "@/lib/demo/data";

const SUB_STATUS: Record<Subscriber["status"], { tr: string; en: string; tone: string }> = {
  active: { tr: "aktif", en: "active", tone: "text-success bg-success/10" },
  unsubscribed: { tr: "çıktı", en: "unsubscribed", tone: "text-muted-foreground bg-muted" },
  bounced: { tr: "bounce", en: "bounced", tone: "text-destructive bg-destructive/10" },
};

export default function AudiencePage() {
  const { t, lang } = useLang();
  const [query, setQuery] = useState("");
  const [listFilter, setListFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Subscriber | null>(null);

  const rows = subscribers.filter(
    (s) =>
      (listFilter === "all" || t(s.list) === listFilter) &&
      (!query || s.name.toLowerCase().includes(query.toLowerCase()) || s.email.toLowerCase().includes(query.toLowerCase())),
  );

  const meta = [
    { l: lang === "tr" ? "Toplam abone" : "Total subscribers", v: audienceMeta.total.toLocaleString("en-US"), c: "var(--color-chip-open)", d: `+${audienceMeta.growth30d}%` },
    { l: lang === "tr" ? "Etkin oranı" : "Engaged rate", v: `${audienceMeta.engaged}%`, c: "var(--color-chip-click)", d: null },
    { l: lang === "tr" ? "30g büyüme" : "30d growth", v: `+${audienceMeta.growth30d}%`, c: "var(--color-chip-revenue)", d: null },
    { l: lang === "tr" ? "Çıkış oranı" : "Unsub rate", v: `${audienceMeta.unsubRate}%`, c: "var(--color-chip-unsub)", d: null },
  ];

  const listNames = ["all", ...lists.map((l) => t(l.name))];

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{lang === "tr" ? "Kitle" : "Audience"}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr" ? "Listeler, segmentler ve aboneler — tek yerde." : "Lists, segments and subscribers — in one place."}
          </p>
        </div>
        <button className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90">
          <UserPlus className="h-4 w-4" />
          {lang === "tr" ? "Abone ekle" : "Add subscriber"}
        </button>
      </div>

      {/* Meta row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {meta.map((s) => (
          <div key={s.l} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: s.c }} />
              <p className="text-[12.5px] font-medium text-muted-foreground">{s.l}</p>
            </div>
            <div className="mt-2.5 flex items-end justify-between">
              <p className="tnum text-[24px] font-bold leading-none">{s.v}</p>
              {s.d && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-success">
                  <ArrowUpRight className="h-3 w-3" />{s.d}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Growth + list split */}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-display text-[15px] font-semibold tracking-tight">{t(growthMeta.title)}</h3>
              <p className="text-xs text-muted-foreground">{t(growthMeta.subtitle)}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
              <ArrowUpRight className="h-3 w-3" />{growthMeta.delta}
            </span>
          </div>
          <p className="mt-3 tnum text-2xl font-bold leading-none">{audienceMeta.total.toLocaleString("en-US")}</p>
          <div className="mt-4">
            <AreaChart data={growth.map((g) => g.value)} labels={growth.map((g) => g.label)} height={160} />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Listeler" : "Lists"}</h3>
          <SegmentedBar
            className="mt-4"
            segments={lists.map((l) => ({ label: t(l.name), value: Math.round((l.count / audienceMeta.total) * 100), color: l.color }))}
          />
          <div className="mt-4 space-y-2">
            {lists.map((l) => (
              <div key={l.id} className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/30 px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
                <span className="text-[13px] font-medium">{t(l.name)}</span>
                <span className="tnum ml-auto text-[13px] font-semibold">{formatCompact(l.count)}</span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-success">
                  <ArrowUpRight className="h-3 w-3" />{l.growth}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Segments */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Segmentler" : "Segments"}</h3>
          <button className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted">
            <Plus className="h-3.5 w-3.5 text-muted-foreground" />
            {lang === "tr" ? "Segment oluştur" : "Create segment"}
          </button>
        </div>
        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {segments.map((s) => (
            <div key={s.id} className="bg-card p-4">
              <p className="text-[13px] font-semibold">{t(s.name)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{t(s.rule)}</p>
              <p className="tnum mt-2 text-lg font-bold">{s.count.toLocaleString("en-US")}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subscribers table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-4">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Aboneler" : "Subscribers"}</h2>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === "tr" ? "Abone ara…" : "Search subscribers…"}
                className="w-32 bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-44"
              />
            </div>
            <button className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              {lang === "tr" ? "Filtre" : "Filter"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-4 py-2.5">
          {listNames.map((name) => {
            const on = listFilter === name;
            const label = name === "all" ? (lang === "tr" ? "Tümü" : "All") : name;
            return (
              <button
                key={name}
                onClick={() => setListFilter(name)}
                className={cn(
                  "inline-flex items-center rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors",
                  on ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="label-mono py-2.5 pl-4 font-medium text-muted-foreground">{lang === "tr" ? "Abone" : "Subscriber"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Liste" : "List"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Telefon" : "Phone"}</th>
                <th className="label-mono py-2.5 text-center font-medium text-muted-foreground">{lang === "tr" ? "Onay" : "Consent"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">LTV</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Katıldı" : "Joined"}</th>
                <th className="label-mono py-2.5 pr-4 text-right font-medium text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const st = SUB_STATUS[s.status];
                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelected(s)}
                    className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ backgroundImage: "var(--grad-brand)" }}>
                          {initials(s.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold leading-tight">{s.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3"><span className="inline-flex rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{t(s.list)}</span></td>
                    <td className="py-3 text-[12.5px] text-muted-foreground">{s.phone}</td>
                    <td className="py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        {s.emailConsent ? <ShieldCheck className="h-3.5 w-3.5 text-success" /> : <ShieldOff className="h-3.5 w-3.5 text-muted-foreground/50" />}
                        {s.smsConsent ? <MessageCircle className="h-3.5 w-3.5 text-[color:var(--color-chip-click)]" /> : <MessageCircle className="h-3.5 w-3.5 text-muted-foreground/30" />}
                        {s.whatsappConsent ? <MessageSquare className="h-3.5 w-3.5 text-success" /> : <MessageSquare className="h-3.5 w-3.5 text-muted-foreground/30" />}
                      </div>
                    </td>
                    <td className="py-3 text-right"><span className="tnum font-medium">{s.ltv > 0 ? `$${s.ltv}` : "—"}</span></td>
                    <td className="py-3 text-[13px] text-muted-foreground">{formatDate(s.joined)}</td>
                    <td className="py-3 pr-4 text-right">
                      <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize", st.tone)}>
                        {lang === "tr" ? st.tr : st.en}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                    {lang === "tr" ? "Bu filtreyle abone yok." : "No subscribers match this filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 px-5 py-4 text-sm text-muted-foreground">
        <Users className="h-4 w-4 text-primary" />
        {lang === "tr"
          ? "Demo modda örnek aboneler gösteriliyor. Supabase'i bağlayınca gerçek listeler buraya düşer."
          : "Showing sample subscribers in demo mode. Connect Supabase and your real lists land here."}
      </div>

      {selected && <Customer360 customer={selected} onClose={() => setSelected(null)} lang={lang} />}
    </div>
  );
}
