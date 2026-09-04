"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Send,
  Search,
  Filter,
  Plus,
  Zap,
  Mail,
  MessageCircle,
  MessageSquare,
  ArrowUpRight,
  ArrowRight,
  MousePointerClick,
} from "lucide-react";
import { MiniBars } from "@/components/app/charts";
import { SmsComposer } from "@/components/app/sms-composer";
import { WhatsappComposer } from "@/components/app/whatsapp-composer";
import { useLang } from "@/components/i18n/language-provider";
import { cn, formatUsd } from "@/lib/utils";
import { campaigns, type CampaignStatus, type Channel } from "@/lib/demo/data";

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
  return `${d.getUTCDate()} ${d.toLocaleString("en-US", { month: "short", timeZone: "UTC" })}`;
}

export default function CampaignsPage() {
  const { t, lang } = useLang();
  const [statusFilter, setStatusFilter] = useState<"all" | CampaignStatus>("all");
  const [channelFilter, setChannelFilter] = useState<"all" | Channel>("all");
  const [query, setQuery] = useState("");
  const [channelPickerOpen, setChannelPickerOpen] = useState(false);
  const [smsComposerOpen, setSmsComposerOpen] = useState(false);
  const [whatsappComposerOpen, setWhatsappComposerOpen] = useState(false);

  // Pre-filter by channel when arriving from a "View all" link on /sms or
  // /whatsapp (?channel=sms|whatsapp|email). Read directly off the URL
  // instead of useSearchParams so this stays a plain client component.
  useEffect(() => {
    const ch = new URLSearchParams(window.location.search).get("channel");
    if (ch === "email" || ch === "sms" || ch === "whatsapp") setChannelFilter(ch);
  }, []);

  const channelScoped = channelFilter === "all" ? campaigns : campaigns.filter((c) => c.channel === channelFilter);
  const rows = channelScoped.filter(
    (c) =>
      (statusFilter === "all" || c.status === statusFilter) &&
      (!query ||
        c.name.toLowerCase().includes(query.toLowerCase()) ||
        c.subject.toLowerCase().includes(query.toLowerCase())),
  );

  // Summary is scoped to the selected channel — "open rate" isn't a real metric
  // for SMS/WhatsApp (they don't track opens), so it swaps for delivery rate.
  const totalSent = channelScoped.reduce((s, c) => s + c.sent, 0);
  const totalRevenue = channelScoped.reduce((s, c) => s + c.revenue, 0);
  const sentCampaigns = channelScoped.filter((c) => c.sent > 0);
  const avgOpen = sentCampaigns.reduce((s, c) => s + c.openRate, 0) / (sentCampaigns.length || 1);
  const avgClick = sentCampaigns.reduce((s, c) => s + c.clickRate, 0) / (sentCampaigns.length || 1);
  const avgDelivered = sentCampaigns.reduce((s, c) => s + (c.delivered / c.sent) * 100, 0) / (sentCampaigns.length || 1);
  const showOpenRate = channelFilter === "all" || channelFilter === "email";

  const summary = [
    { l: lang === "tr" ? "Toplam gönderim" : "Total sent", v: totalSent.toLocaleString("en-US"), c: "var(--color-chip-deliver)" },
    showOpenRate
      ? { l: lang === "tr" ? "Ort. açılma" : "Avg open", v: `${avgOpen.toFixed(1)}%`, c: "var(--color-chip-open)" }
      : { l: lang === "tr" ? "Ort. teslim" : "Avg delivered", v: `${avgDelivered.toFixed(1)}%`, c: "var(--color-chip-open)" },
    { l: lang === "tr" ? "Ort. tıklama" : "Avg click", v: `${avgClick.toFixed(1)}%`, c: "var(--color-chip-click)" },
    { l: lang === "tr" ? "Toplam gelir" : "Total revenue", v: formatUsd(totalRevenue), c: "var(--color-chip-revenue)" },
  ];

  const CHANNEL_HUB: Record<Exclude<Channel, "email">, { href: string; tr: string; en: string }> = {
    sms: { href: "/sms", tr: "SMS kanal merkezine git", en: "Go to the SMS channel hub" },
    whatsapp: { href: "/whatsapp", tr: "WhatsApp kanal merkezine git", en: "Go to the WhatsApp channel hub" },
  };

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{lang === "tr" ? "Kampanyalar" : "Campaigns"}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr" ? "Bülten ve kampanyalarını tasarla, gönder ve ölç." : "Design, send and measure your newsletters and campaigns."}
          </p>
        </div>
        <div className="relative ml-auto">
          <button
            onClick={() => setChannelPickerOpen((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            {lang === "tr" ? "Kampanya oluştur" : "Create campaign"}
          </button>
          {channelPickerOpen && (
            <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-pop">
              <p className="label-mono px-2.5 pb-1 pt-1 text-muted-foreground">{lang === "tr" ? "Kanal seç" : "Choose channel"}</p>
              <button
                onClick={() => setChannelPickerOpen(false)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors hover:bg-muted"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-primary/10 text-primary"><Mail className="h-3.5 w-3.5" /></span>
                Email
              </button>
              <button
                onClick={() => { setChannelPickerOpen(false); setSmsComposerOpen(true); }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors hover:bg-muted"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[color:var(--color-chip-click)]/10 text-[color:var(--color-chip-click)]"><MessageCircle className="h-3.5 w-3.5" /></span>
                SMS
              </button>
              <button
                onClick={() => { setChannelPickerOpen(false); setWhatsappComposerOpen(true); }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors hover:bg-muted"
              >
                <span className="grid h-7 w-7 place-items-center rounded-md bg-success/10 text-success"><MessageSquare className="h-3.5 w-3.5" /></span>
                WhatsApp
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Channel filter — Email / SMS / WhatsApp */}
      <div className="flex flex-wrap items-center gap-3">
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

        {/* Points to the channel hub for template/consent/setup — the thing
            that lives there and not in this cross-channel report. */}
        {(channelFilter === "sms" || channelFilter === "whatsapp") && (
          <Link
            href={CHANNEL_HUB[channelFilter].href}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-primary hover:underline"
          >
            {lang === "tr" ? CHANNEL_HUB[channelFilter].tr : CHANNEL_HUB[channelFilter].en}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {summary.map((s) => (
          <div key={s.l} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: s.c }} />
              <p className="text-[12.5px] font-medium text-muted-foreground">{s.l}</p>
            </div>
            <p className="tnum mt-2.5 text-[24px] font-bold leading-none">{s.v}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-4">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Tüm kampanyalar" : "All campaigns"}</h2>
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

        <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-4 py-2.5">
          {FILTERS.map((f) => {
            const on = statusFilter === f.id;
            const count = f.id === "all" ? channelScoped.length : channelScoped.filter((c) => c.status === f.id).length;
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
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Kitle" : "Audience"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Gönderildi" : "Sent"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Açılma" : "Open"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Tıklama" : "Click"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Gelir" : "Revenue"}</th>
                <th className="label-mono py-2.5 pr-4 text-right font-medium text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const st = STATUS_META[row.status];
                return (
                  <tr key={row.id} className="border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50">
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-lg", row.type === "automation" ? "bg-[color:var(--color-chip-click)]/10 text-[color:var(--color-chip-click)]" : "bg-primary/10 text-primary")}>
                          {row.type === "automation" ? <Zap className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate font-semibold leading-tight">
                            {row.channel === "sms" ? <MessageCircle className="h-3 w-3 shrink-0 text-[color:var(--color-chip-click)]" />
                              : row.channel === "whatsapp" ? <MessageSquare className="h-3 w-3 shrink-0 text-success" />
                              : <Mail className="h-3 w-3 shrink-0 text-primary" />}
                            {row.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">{row.channel === "email" ? row.subject : row.message}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-[13px] text-muted-foreground">{t(row.audience)}</td>
                    <td className="py-3 text-right"><span className="tnum font-semibold">{row.sent > 0 ? row.sent.toLocaleString("en-US") : "—"}</span></td>
                    <td className="py-3 text-right"><span className="tnum">{row.openRate > 0 ? `${row.openRate}%` : "—"}</span></td>
                    <td className="py-3 text-right"><span className="tnum">{row.clickRate > 0 ? `${row.clickRate}%` : "—"}</span></td>
                    <td className="py-3 text-right"><span className="tnum font-medium text-success">{row.revenue > 0 ? formatUsd(row.revenue) : "—"}</span></td>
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
                  <td colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                    {lang === "tr" ? "Bu filtreyle kampanya yok." : "No campaigns match this filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Send-volume mini panel */}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Aylık gönderim hacmi" : "Monthly send volume"}</h3>
              <p className="text-xs text-muted-foreground">{lang === "tr" ? "Son 12 hafta" : "Last 12 weeks"}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
              <ArrowUpRight className="h-3 w-3" />+18%
            </span>
          </div>
          <MiniBars className="mt-5" data={[18, 24, 31, 28, 42, 38, 47, 44, 52, 49, 58, 61]} color="var(--color-primary)" height={120} />
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-primary" />
            <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "En iyi kampanya" : "Top campaign"}</h3>
          </div>
          <p className="mt-3 text-[13px] font-semibold">Flash sale — 48h</p>
          <p className="text-xs text-muted-foreground">⚡ 48 hours only: 25% off everything</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {[
              { l: lang === "tr" ? "Açılma" : "Opens", v: "51.8%" },
              { l: lang === "tr" ? "Tıklama" : "Clicks", v: "11.2%" },
              { l: lang === "tr" ? "Gelir" : "Revenue", v: "$22.1K" },
            ].map((m) => (
              <div key={m.l} className="rounded-xl border border-border bg-muted/30 p-3">
                <p className="tnum text-base font-bold leading-none">{m.v}</p>
                <p className="mt-1 text-[10.5px] text-muted-foreground">{m.l}</p>
              </div>
            ))}
          </div>
          <button className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-card py-2 text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground">
            <MousePointerClick className="h-3.5 w-3.5" />
            {lang === "tr" ? "Raporu aç" : "Open report"}
          </button>
        </div>
      </div>

      <SmsComposer open={smsComposerOpen} onClose={() => setSmsComposerOpen(false)} />
      <WhatsappComposer open={whatsappComposerOpen} onClose={() => setWhatsappComposerOpen(false)} />
    </div>
  );
}
