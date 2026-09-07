"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Send,
  Filter,
  Search,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Check,
  Mail,
  MessageCircle,
  MessageSquare,
  MousePointerClick,
  Plus,
  Zap,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AreaChart, Funnel, MiniBars, SegmentedBar } from "@/components/app/charts";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";
import { cn, formatUsd, formatCompact, formatRelative } from "@/lib/utils";
import {
  channelStats,
  audienceMeta,
  growth,
  growthMeta,
  deliverability,
  activity,
  type Campaign,
  type CampaignStatus,
  type Channel,
} from "@/lib/demo/data";

const STATUS_META: Record<CampaignStatus, { tr: string; en: string; tone: string }> = {
  sent: { tr: "gönderildi", en: "sent", tone: "text-success bg-success/10" },
  sending: { tr: "gönderiliyor", en: "sending", tone: "text-info bg-info/10" },
  scheduled: { tr: "zamanlandı", en: "scheduled", tone: "text-warning-foreground bg-warning/15" },
  draft: { tr: "taslak", en: "draft", tone: "text-muted-foreground bg-muted" },
};

const FILTERS: { id: "all" | CampaignStatus; tr: string; en: string }[] = [
  { id: "all", tr: "Tümü", en: "All" },
  { id: "sent", tr: "Gönderildi", en: "Sent" },
  { id: "sending", tr: "Gönderiliyor", en: "Sending" },
  { id: "scheduled", tr: "Zamanlandı", en: "Scheduled" },
  { id: "draft", tr: "Taslak", en: "Draft" },
];

function fmtDate(iso: string) {
  const d = new Date(iso);
  const day = d.getUTCDate();
  const mon = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  return `${day} ${mon}`;
}

export default function DashboardPage() {
  const { t, lang } = useLang();
  const { campaigns, automations, lists, segments } = useStore();
  const [selected, setSelected] = useState<string | null>("c1");
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | CampaignStatus>("all");
  const [channelFilter, setChannelFilter] = useState<"all" | Channel>("all");
  const [query, setQuery] = useState("");

  const rows = campaigns.filter(
    (c) =>
      (statusFilter === "all" || c.status === statusFilter) &&
      (channelFilter === "all" || c.channel === channelFilter) &&
      (!query || c.name.toLowerCase().includes(query.toLowerCase()) || c.subject.toLowerCase().includes(query.toLowerCase())),
  );
  const channelScopedCampaigns = channelFilter === "all" ? campaigns : campaigns.filter((c) => c.channel === channelFilter);
  const active = campaigns.find((c) => c.id === selected) ?? campaigns[0];
  const maxLinks = Math.max(1, ...active.links.map((l) => l.clicks));

  return (
    <div className="mx-auto max-w-[1500px] animate-fade-in">
      <div className={cn("grid gap-6", drawerOpen ? "xl:grid-cols-[1fr_380px]" : "grid-cols-1")}>
        {/* ── Main column ──────────────────────────────────────────── */}
        <div className="min-w-0 space-y-6">
          {/* Page header */}
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight">
                {lang === "tr" ? "Genel bakış" : "Overview"}
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {lang === "tr"
                  ? "Kampanyalar, otomasyonlar ve kitle — tek bakışta."
                  : "Campaigns, automations and audience — at a glance."}
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-pill transition-colors hover:bg-muted">
                <Mail className="h-4 w-4 text-muted-foreground" />
                {lang === "tr" ? "Şablonlar" : "Templates"}
              </button>
              <button className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90">
                <Plus className="h-4 w-4" />
                {lang === "tr" ? "Kampanya oluştur" : "Create campaign"}
              </button>
            </div>
          </div>

          {/* Channel filter — Email / SMS / WhatsApp performance split */}
          <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-pill">
            {(["all", "email", "sms", "whatsapp"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setChannelFilter(c)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors",
                  channelFilter === c ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {c === "email" && <Mail className="h-3.5 w-3.5" />}
                {c === "sms" && <MessageCircle className="h-3.5 w-3.5" />}
                {c === "whatsapp" && <MessageSquare className="h-3.5 w-3.5" />}
                {c === "all" ? (lang === "tr" ? "Tümü" : "All") : c === "email" ? "Email" : c === "sms" ? "SMS" : "WhatsApp"}
              </button>
            ))}
          </div>

          {/* Stat row */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {channelStats[channelFilter].map((s) => {
              const up = s.delta >= 0;
              return (
                <div key={s.key} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                    <p className="text-[12.5px] font-medium text-muted-foreground">{t(s.label)}</p>
                  </div>
                  <div className="mt-2.5 flex items-end justify-between">
                    <p className="tnum text-[26px] font-bold leading-none text-foreground">{s.value}</p>
                    <span className={cn("inline-flex items-center gap-0.5 text-[11px] font-semibold", up ? "text-success" : "text-destructive")}>
                      {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                      {Math.abs(s.delta).toFixed(1)}%
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">{t(s.hint)}</p>
                </div>
              );
            })}
          </div>

          {/* Campaigns list */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-4">
              <h2 className="font-display text-[15px] font-semibold tracking-tight">
                {lang === "tr" ? "Kampanyalar" : "Campaigns"}
              </h2>
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={lang === "tr" ? "Kampanya ara…" : "Search campaigns…"}
                    className="w-32 bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-44"
                  />
                </div>
                <button className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted">
                  <Filter className="h-3.5 w-3.5 text-muted-foreground" />
                  {lang === "tr" ? "Filtre" : "Filter"}
                </button>
              </div>
            </div>

            {/* status filter pills (useState) */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-4 py-2.5">
              {FILTERS.map((f) => {
                const on = statusFilter === f.id;
                const count = f.id === "all" ? channelScopedCampaigns.length : channelScopedCampaigns.filter((c) => c.status === f.id).length;
                return (
                  <button
                    key={f.id}
                    onClick={() => setStatusFilter(f.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors",
                      on ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {lang === "tr" ? f.tr : f.en}
                    <span className={cn("tnum text-[10.5px]", on ? "text-primary-foreground/80" : "text-muted-foreground/70")}>{count}</span>
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left">
                    <th className="label-mono py-2.5 pl-4 font-medium text-muted-foreground">{lang === "tr" ? "Kampanya" : "Campaign"}</th>
                    <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Tür" : "Type"}</th>
                    <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Gönderildi" : "Sent"}</th>
                    <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Açılma" : "Open"}</th>
                    <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Tıklama" : "Click"}</th>
                    <th className="label-mono py-2.5 pr-4 text-right font-medium text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const isSel = row.id === selected;
                    const st = STATUS_META[row.status];
                    return (
                      <tr
                        key={row.id}
                        onClick={() => { setSelected(row.id); setDrawerOpen(true); }}
                        className={cn(
                          "cursor-pointer border-b border-border/60 transition-colors last:border-0",
                          isSel ? "bg-primary/[0.04]" : "hover:bg-muted/50",
                        )}
                      >
                        <td className="py-3 pl-4">
                          <div className="flex items-center gap-2.5">
                            <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", row.type === "automation" ? "bg-[color:var(--color-chip-click)]/10 text-[color:var(--color-chip-click)]" : "bg-primary/10 text-primary")}>
                              {row.type === "automation" ? <Zap className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-semibold leading-tight">{row.name}</p>
                              <p className="truncate text-xs text-muted-foreground">{row.channel === "email" ? row.subject : row.message}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium capitalize text-muted-foreground">
                            {row.channel === "sms" ? <MessageCircle className="h-3 w-3" />
                              : row.channel === "whatsapp" ? <MessageSquare className="h-3 w-3 text-success" />
                              : <Mail className="h-3 w-3" />}
                            {row.type === "automation" ? (lang === "tr" ? "otomasyon" : "automation") : (lang === "tr" ? "kampanya" : "campaign")}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <span className="tnum font-semibold">{row.sent > 0 ? row.sent.toLocaleString("en-US") : "—"}</span>
                        </td>
                        <td className="py-3 text-right">
                          <span className="tnum">{row.openRate > 0 ? `${row.openRate}%` : "—"}</span>
                        </td>
                        <td className="py-3 text-right">
                          <span className="tnum">{row.clickRate > 0 ? `${row.clickRate}%` : "—"}</span>
                        </td>
                        <td className="py-3 pr-4 text-right">
                          <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize", st.tone)}>
                            {lang === "tr" ? st.tr : st.en}
                          </span>
                          <p className="tnum mt-1 text-[11px] text-muted-foreground">{fmtDate(row.date)}</p>
                        </td>
                      </tr>
                    );
                  })}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                        {lang === "tr" ? "Bu filtreyle kampanya yok." : "No campaigns match this filter."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Subscriber growth + audience split */}
          <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
            {/* growth area chart */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-display text-[15px] font-semibold tracking-tight">{t(growthMeta.title)}</h3>
                  <p className="text-xs text-muted-foreground">{t(growthMeta.subtitle)}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                  <ArrowUpRight className="h-3 w-3" />
                  {growthMeta.delta}
                </span>
              </div>
              <p className="mt-3 tnum text-2xl font-bold leading-none">{audienceMeta.total.toLocaleString("en-US")}</p>
              <div className="mt-4">
                <AreaChart data={growth.map((g) => g.value)} labels={growth.map((g) => g.label)} height={150} />
              </div>
            </div>

            {/* audience / lists */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[15px] font-semibold tracking-tight">
                  {lang === "tr" ? "Kitle" : "Audience"}
                </h3>
                <Link href="/audience" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
                  {lang === "tr" ? "Yönet" : "Manage"}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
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

          {/* Automations panel */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Otomasyonlar" : "Automations"}</h3>
                <p className="text-xs text-muted-foreground">{lang === "tr" ? "Uyurken çalışan akışlar." : "Flows that work while you sleep."}</p>
              </div>
              <Link href="/automations" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
                {lang === "tr" ? "Tümü" : "View all"}<ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {automations.map((a) => (
                <div key={a.id} className="rounded-xl border border-border bg-muted/20 p-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 text-[13.5px] font-semibold">
                      <Zap className="h-4 w-4 text-[color:var(--color-chip-click)]" />
                      {t(a.name)}
                    </span>
                    <span className={cn("h-2 w-2 rounded-full", a.active ? "bg-success" : "bg-muted-foreground/40")} />
                  </div>
                  <p className="mt-1 text-[11.5px] text-muted-foreground">{t(a.trigger)}</p>
                  {/* flow steps */}
                  <div className="mt-3 flex items-center gap-1">
                    {a.steps.map((s, i) => (
                      <div key={i} className="flex items-center">
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            s.kind === "trigger" ? "bg-primary"
                              : s.kind === "email" ? "bg-[color:var(--color-chip-open)]"
                              : s.kind === "sms" ? "bg-[color:var(--color-chip-click)]"
                              : s.kind === "whatsapp" ? "bg-success"
                              : s.kind === "condition" || s.kind === "purchase_check" || s.kind === "consent_check" ? "bg-warning"
                              : "bg-border",
                          )}
                          title={t(s.label)}
                        />
                        {i < a.steps.length - 1 && <span className="h-px w-3 bg-border" />}
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
                    <div>
                      <p className="text-[10.5px] text-muted-foreground">{lang === "tr" ? "Dönüşüm" : "Conversion"}</p>
                      <p className="tnum text-sm font-bold">{a.conversion}%</p>
                    </div>
                    <div>
                      <p className="text-[10.5px] text-muted-foreground">{lang === "tr" ? "Gelir" : "Revenue"}</p>
                      <p className="tnum text-sm font-bold text-success">{formatUsd(a.revenue)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Deliverability + activity */}
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            {/* Deliverability panel */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Teslim edilebilirlik" : "Deliverability"}</h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                  <ShieldCheck className="h-3 w-3" />
                  {deliverability.score}%
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  { l: lang === "tr" ? "Gelen kutusu" : "Inbox", v: `${deliverability.inbox}%`, c: "var(--color-chip-deliver)" },
                  { l: lang === "tr" ? "Spam" : "Spam", v: `${deliverability.spam}%`, c: "var(--color-chip-unsub)" },
                  { l: lang === "tr" ? "Bounce" : "Bounce", v: `${deliverability.bounce}%`, c: "var(--color-chip-bounce)" },
                ].map((m) => (
                  <div key={m.l} className="rounded-xl border border-border bg-muted/30 p-3">
                    <span className="mb-1 block h-1.5 w-1.5 rounded-full" style={{ background: m.c }} />
                    <p className="tnum text-lg font-bold leading-none">{m.v}</p>
                    <p className="mt-1 text-[10.5px] text-muted-foreground">{m.l}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {deliverability.checks.map((c) => (
                  <div key={c.key} className="flex items-center gap-2.5 text-[13px]">
                    <span className={cn("grid h-5 w-5 place-items-center rounded-full", c.ok ? "bg-success/12 text-success" : "bg-warning/15 text-warning-foreground")}>
                      {c.ok ? <Check className="h-3 w-3" strokeWidth={3} /> : <X className="h-3 w-3" />}
                    </span>
                    <span className="font-medium">{t(c.label)}</span>
                    <span className="ml-auto label-mono text-muted-foreground">{c.key}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity feed */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
              <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Son hareketler" : "Recent activity"}</h3>
              <div className="mt-4 space-y-3.5">
                {activity.map((a) => (
                  <div key={a.id} className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        "mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full",
                        a.tone === "success" ? "bg-success" : a.tone === "warning" ? "bg-warning" : a.tone === "info" ? "bg-info" : "bg-muted-foreground",
                      )}
                    />
                    <div className="min-w-0 text-[13px]">
                      <p className="leading-snug">
                        <span className="font-semibold">{a.who}</span>{" "}
                        <span className="text-muted-foreground">{t(a.action)}</span>{" "}
                        <span className="font-medium">{a.target}</span>
                      </p>
                      <p className="text-[11px] text-muted-foreground">{formatRelative(a.at)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Segments strip */}
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            <div className="flex items-center justify-between border-b border-border p-4">
              <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Segmentler" : "Segments"}</h3>
              <Link href="/audience" className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
                {lang === "tr" ? "Tümü" : "View all"}<ArrowUpRight className="h-3 w-3" />
              </Link>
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
        </div>

        {/* ── Right detail drawer (campaign) ──────────────────────────── */}
        {drawerOpen && (
          <CampaignDrawer
            campaign={active}
            maxLinks={maxLinks}
            onClose={() => setDrawerOpen(false)}
            lang={lang}
          />
        )}
      </div>
    </div>
  );
}

/* ── Campaign detail drawer: email preview + funnel + link heatmap ─────────── */
function CampaignDrawer({
  campaign,
  maxLinks,
  onClose,
  lang,
}: {
  campaign: Campaign;
  maxLinks: number;
  onClose: () => void;
  lang: "tr" | "en";
}) {
  const sent = campaign.sent || campaign.delivered || 1;
  const funnel = [
    { label: lang === "tr" ? "Gönderildi" : "Sent", value: campaign.sent, pct: 100, color: "var(--seg-1)" },
    { label: lang === "tr" ? "Açıldı" : "Opened", value: campaign.opened, pct: campaign.sent ? Math.round((campaign.opened / sent) * 100) : 0, color: "var(--color-chip-open)" },
    { label: lang === "tr" ? "Tıklandı" : "Clicked", value: campaign.clicked, pct: campaign.sent ? Math.round((campaign.clicked / sent) * 100) : 0, color: "var(--color-chip-click)" },
  ];

  return (
    <aside className="animate-float-up xl:sticky xl:top-2 xl:self-start">
      <div className="space-y-5 rounded-2xl border border-border bg-card p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">
            {lang === "tr" ? "Kampanya detayı" : "Campaign details"}
          </h2>
          <button
            onClick={onClose}
            aria-label={lang === "tr" ? "Kapat" : "Close"}
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* header */}
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="text-[13px] font-semibold leading-tight">{campaign.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{campaign.subject}</p>
        </div>

        {/* email preview (block-based) */}
        <div>
          <p className="label-mono mb-2 text-muted-foreground">{lang === "tr" ? "E-posta önizleme" : "Email preview"}</p>
          <div className="mx-auto max-w-[280px] space-y-2.5 rounded-xl border border-border bg-card p-4 shadow-soft">
            {campaign.preview.map((b, i) => (
              <EmailBlock key={i} block={b} />
            ))}
          </div>
        </div>

        {/* performance funnel */}
        <div>
          <p className="label-mono mb-2.5 text-muted-foreground">{lang === "tr" ? "Performans hunisi" : "Performance funnel"}</p>
          {campaign.sent > 0 ? (
            <Funnel steps={funnel} />
          ) : (
            <p className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
              {lang === "tr" ? "Henüz gönderilmedi." : "Not sent yet."}
            </p>
          )}
        </div>

        {/* link heatmap */}
        {campaign.links.length > 0 && (
          <div>
            <p className="label-mono mb-2.5 text-muted-foreground">{lang === "tr" ? "Bağlantı ısı haritası" : "Link heatmap"}</p>
            <div className="space-y-2">
              {campaign.links.map((l) => (
                <div key={l.label} className="relative overflow-hidden rounded-lg border border-border px-3 py-2">
                  <span
                    className="absolute inset-y-0 left-0 bg-primary/[0.10]"
                    style={{ width: `${(l.clicks / maxLinks) * 100}%` }}
                    aria-hidden
                  />
                  <div className="relative flex items-center justify-between gap-2 text-[12.5px]">
                    <span className="truncate">{l.label}</span>
                    <span className="tnum shrink-0 font-semibold">{l.clicks.toLocaleString("en-US")}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* clicks-over-time mini bars */}
        {campaign.sent > 0 && (
          <div>
            <p className="label-mono mb-2 text-muted-foreground">{lang === "tr" ? "Saatlik tıklama" : "Clicks by hour"}</p>
            <MiniBars data={[4, 9, 18, 31, 42, 38, 27, 19, 22, 14, 9, 6]} color="var(--color-chip-click)" height={56} />
          </div>
        )}

        <button className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          <MousePointerClick className="h-4 w-4" />
          {lang === "tr" ? "Tam raporu aç" : "Open full report"}
        </button>
      </div>

      {/* quick audience card */}
      <div className="mt-5 rounded-2xl border border-border bg-card p-5 shadow-soft">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Kitle özeti" : "Audience snapshot"}</h3>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {[
            { l: lang === "tr" ? "Toplam" : "Total", v: formatCompact(audienceMeta.total) },
            { l: lang === "tr" ? "Etkin" : "Engaged", v: `${audienceMeta.engaged}%` },
            { l: lang === "tr" ? "Büyüme" : "Growth", v: `+${audienceMeta.growth30d}%` },
            { l: lang === "tr" ? "Çıkış" : "Unsub", v: `${audienceMeta.unsubRate}%` },
          ].map((m) => (
            <div key={m.l} className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">{m.l}</p>
              <p className="tnum mt-1 text-base font-bold leading-none">{m.v}</p>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

function EmailBlock({ block }: { block: Campaign["preview"][number] }) {
  switch (block.kind) {
    case "logo":
      return (
        <span className="grid h-7 w-7 place-items-center rounded-md text-white" style={{ backgroundImage: "var(--grad-brand)" }}>
          <Send className="h-3.5 w-3.5" />
        </span>
      );
    case "hero":
      return (
        <div className="rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 px-3 py-4 text-center">
          <p className="text-[13px] font-bold">{block.text}</p>
        </div>
      );
    case "text":
      return <p className="text-[11px] leading-relaxed text-muted-foreground">{block.text}</p>;
    case "button":
      return (
        <div className="flex justify-center pt-0.5">
          <span className="rounded-md bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground">{block.text}</span>
        </div>
      );
    case "products":
      return (
        <div className="grid grid-cols-3 gap-1.5 pt-0.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1">
              <div className="aspect-square rounded-md bg-muted" />
              <div className="h-1 w-full rounded-full bg-border" />
            </div>
          ))}
        </div>
      );
    case "footer":
      return (
        <div className="space-y-1 border-t border-border pt-2">
          <div className="mx-auto h-1 w-1/2 rounded-full bg-border" />
          <div className="mx-auto h-1 w-1/3 rounded-full bg-border" />
        </div>
      );
    default:
      return null;
  }
}
