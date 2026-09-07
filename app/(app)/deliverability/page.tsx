"use client";

import { useState } from "react";
import { ShieldCheck, ShieldAlert, Search, X, Mail, MessageCircle, MessageSquare } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { cn, formatDate, formatRate, formatCompact } from "@/lib/utils";
import {
  deliverability,
  providerStats,
  deliveryLogs,
  DELIVERY_STATUS_LABEL,
  type DeliveryLog,
  type DeliveryStatus,
  type Channel,
} from "@/lib/demo/data";

const CHANNEL_ICON: Record<Channel, typeof Mail> = { email: Mail, sms: MessageCircle, whatsapp: MessageSquare };
const CHANNEL_LABEL: Record<Channel, string> = { email: "Email", sms: "SMS", whatsapp: "WhatsApp" };

const STATUS_TONE: Record<DeliveryStatus, string> = {
  delivered: "text-success bg-success/10",
  opened: "text-[color:var(--color-chip-click)] bg-[color:var(--color-chip-click)]/10",
  clicked: "text-primary bg-primary/10",
  bounced: "text-destructive bg-destructive/10",
  failed: "text-destructive bg-destructive/10",
  spam: "text-warning-foreground bg-warning/15",
};

export default function DeliverabilityPage() {
  const { lang } = useLang();
  const [query, setQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState<"all" | Channel>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | DeliveryStatus>("all");
  const [detailCheck, setDetailCheck] = useState<(typeof deliverability.checks)[number] | null>(null);
  const [detailLog, setDetailLog] = useState<DeliveryLog | null>(null);

  const rows = deliveryLogs.filter(
    (l) =>
      (channelFilter === "all" || l.channel === channelFilter) &&
      (statusFilter === "all" || l.status === statusFilter) &&
      (!query || l.recipient.toLowerCase().includes(query.toLowerCase()) || l.customerName.toLowerCase().includes(query.toLowerCase())),
  );

  const kpis = [
    { l: lang === "tr" ? "Teslimat Skoru" : "Deliverability Score", v: formatRate(deliverability.score) },
    { l: lang === "tr" ? "E-posta Teslim Oranı" : "Email Delivery Rate", v: formatRate(deliverability.emailDeliveryRate) },
    { l: lang === "tr" ? "SMS Teslim Oranı" : "SMS Delivery Rate", v: formatRate(deliverability.smsDeliveryRate) },
    { l: lang === "tr" ? "Bounce Oranı" : "Bounce Rate", v: formatRate(deliverability.bounce) },
    { l: lang === "tr" ? "Spam Oranı" : "Spam Rate", v: formatRate(deliverability.spam) },
  ];

  const emailProviders = providerStats.filter((p) => p.channel === "email");
  const smsProviders = providerStats.filter((p) => p.channel === "sms");

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">{lang === "tr" ? "Teslimat" : "Deliverability"}</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {lang === "tr" ? `Gönderim sağlığı ve teslimat kayıtları — ${deliverability.domain}` : `Sending health and delivery logs — ${deliverability.domain}`}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {kpis.map((k) => (
          <div key={k.l} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="text-[12px] font-medium leading-tight text-muted-foreground">{k.l}</p>
            <p className="tnum mt-2.5 text-[22px] font-bold leading-none">{k.v}</p>
          </div>
        ))}
      </div>

      {/* Domain health */}
      <div>
        <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Alan adı sağlığı" : "Domain health"}</h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {deliverability.checks.map((c) => (
            <div key={c.key} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
              <div className="flex items-center gap-2">
                {c.ok ? <ShieldCheck className="h-4 w-4 text-success" /> : <ShieldAlert className="h-4 w-4 text-warning-foreground" />}
                <p className="text-[13.5px] font-semibold uppercase">{c.label[lang]}</p>
              </div>
              <span className={cn("mt-2 inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold", c.ok ? "text-success bg-success/10" : "text-warning-foreground bg-warning/15")}>
                {c.status[lang]}
              </span>
              <p className="mt-2 text-[11.5px] text-muted-foreground">{lang === "tr" ? "Son kontrol" : "Last checked"}: {formatDate(c.lastChecked)}</p>
              <button onClick={() => setDetailCheck(c)} className="mt-2 text-[12px] font-medium text-primary hover:underline">
                {lang === "tr" ? "Detay" : "Details"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Provider performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ProviderTable title={lang === "tr" ? "Email sağlayıcı performansı" : "Email provider performance"} rows={emailProviders} lang={lang} />
        <ProviderTable title={lang === "tr" ? "SMS operatör performansı" : "SMS carrier performance"} rows={smsProviders} lang={lang} />
      </div>

      {/* Delivery logs */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-4">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Teslimat kayıtları" : "Delivery logs"}</h2>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === "tr" ? "Alıcı ara…" : "Search recipient…"}
                className="w-32 bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-44"
              />
            </div>
            <select value={channelFilter} onChange={(e) => setChannelFilter(e.target.value as "all" | Channel)} className="h-9 rounded-lg border border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="all">{lang === "tr" ? "Tüm kanallar" : "All channels"}</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as "all" | DeliveryStatus)} className="h-9 rounded-lg border border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="all">{lang === "tr" ? "Tüm durumlar" : "All statuses"}</option>
              {(Object.keys(DELIVERY_STATUS_LABEL) as DeliveryStatus[]).map((s) => (
                <option key={s} value={s}>{DELIVERY_STATUS_LABEL[s][lang]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="label-mono py-2.5 pl-4 font-medium text-muted-foreground">{lang === "tr" ? "Alıcı" : "Recipient"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Kanal" : "Channel"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Kampanya" : "Campaign"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Sağlayıcı" : "Provider"}</th>
                <th className="label-mono py-2.5 pr-4 text-right font-medium text-muted-foreground">{lang === "tr" ? "Tarih" : "Date"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => {
                const Icon = CHANNEL_ICON[l.channel];
                return (
                  <tr key={l.id} onClick={() => setDetailLog(l)} className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50">
                    <td className="py-3 pl-4">
                      <p className="font-semibold leading-tight">{l.customerName}</p>
                      <p className="text-xs text-muted-foreground">{l.recipient}</p>
                    </td>
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1.5 text-[12.5px] text-muted-foreground"><Icon className="h-3.5 w-3.5" /> {CHANNEL_LABEL[l.channel]}</span>
                    </td>
                    <td className="py-3 text-[13px] text-muted-foreground">{l.campaign}</td>
                    <td className="py-3">
                      <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold", STATUS_TONE[l.status])}>
                        {DELIVERY_STATUS_LABEL[l.status][lang]}
                      </span>
                    </td>
                    <td className="py-3 text-[13px] text-muted-foreground">{l.provider}</td>
                    <td className="py-3 pr-4 text-right text-[12.5px] text-muted-foreground">{formatDate(l.sentAt)}</td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                    {lang === "tr" ? "Bu filtreyle kayıt yok." : "No logs match this filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {detailCheck && <CheckDetailModal check={detailCheck} lang={lang} onClose={() => setDetailCheck(null)} />}
      {detailLog && <LogDetailDrawer log={detailLog} lang={lang} onClose={() => setDetailLog(null)} />}
    </div>
  );
}

function ProviderTable({ title, rows, lang }: { title: string; rows: typeof providerStats; lang: "tr" | "en" }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
      <div className="border-b border-border p-4">
        <h3 className="font-display text-[15px] font-semibold tracking-tight">{title}</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-muted-foreground">
              <th className="px-4 py-2.5 font-medium">{lang === "tr" ? "Sağlayıcı" : "Provider"}</th>
              <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Gönderim" : "Sent"}</th>
              <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Teslim" : "Delivered"}</th>
              <th className="py-2.5 text-right font-medium">Inbox</th>
              <th className="py-2.5 text-right font-medium">Spam</th>
              <th className="px-4 py-2.5 text-right font-medium">Bounce</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.provider} className="border-b border-border/60 last:border-0">
                <td className="px-4 py-2.5 font-medium">{p.provider}</td>
                <td className="py-2.5 text-right tabular-nums">{formatCompact(p.sent)}</td>
                <td className="py-2.5 text-right tabular-nums">{formatCompact(p.delivered)}</td>
                <td className="py-2.5 text-right tabular-nums">{formatCompact(p.inbox)}</td>
                <td className="py-2.5 text-right tabular-nums">{p.spam > 0 ? formatCompact(p.spam) : "—"}</td>
                <td className="px-4 py-2.5 text-right tabular-nums">{formatCompact(p.bounce)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CheckDetailModal({ check, lang, onClose }: { check: (typeof deliverability.checks)[number]; lang: "tr" | "en"; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[15px] font-bold tracking-tight">{check.label[lang]}</h2>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <span className={cn("mt-3 inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold", check.ok ? "text-success bg-success/10" : "text-warning-foreground bg-warning/15")}>
          {check.status[lang]}
        </span>
        <p className="mt-3 text-[13px] text-muted-foreground">{check.detail[lang]}</p>
        <p className="mt-3 text-[11.5px] text-muted-foreground">{lang === "tr" ? "Son kontrol" : "Last checked"}: {formatDate(check.lastChecked, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
      </div>
    </div>
  );
}

function LogDetailDrawer({ log, lang, onClose }: { log: DeliveryLog; lang: "tr" | "en"; onClose: () => void }) {
  const Icon = CHANNEL_ICON[log.channel];
  const timeline = [
    { label: lang === "tr" ? "Gönderildi" : "Sent", at: log.sentAt },
    { label: lang === "tr" ? "Teslim edildi" : "Delivered", at: log.deliveredAt },
    { label: lang === "tr" ? "Açıldı" : "Opened", at: log.openedAt },
    { label: lang === "tr" ? "Tıklandı" : "Clicked", at: log.clickedAt },
  ].filter((t) => t.at);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/40" onClick={onClose}>
      <div className="h-full w-full max-w-sm overflow-y-auto border-l border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold tracking-tight">{lang === "tr" ? "Teslimat detayı" : "Delivery detail"}</h2>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
          <div>
            <p className="font-semibold leading-tight">{log.customerName}</p>
            <p className="text-xs text-muted-foreground">{log.recipient}</p>
          </div>
          <span className={cn("ml-auto inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold", STATUS_TONE[log.status])}>
            {DELIVERY_STATUS_LABEL[log.status][lang]}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 text-[12.5px]">
          <div><p className="text-muted-foreground">{lang === "tr" ? "Kampanya/Akış" : "Campaign/Flow"}</p><p className="mt-0.5 font-medium">{log.campaign}</p></div>
          <div><p className="text-muted-foreground">{lang === "tr" ? "Sağlayıcı" : "Provider"}</p><p className="mt-0.5 font-medium">{log.provider}</p></div>
          <div><p className="text-muted-foreground">Message ID</p><p className="mt-0.5 truncate font-mono text-[11px]">{log.messageId}</p></div>
          <div><p className="text-muted-foreground">{lang === "tr" ? "Kanal" : "Channel"}</p><p className="mt-0.5 font-medium">{CHANNEL_LABEL[log.channel]}</p></div>
        </div>

        <div className="mt-5">
          <p className="label-mono text-muted-foreground">{lang === "tr" ? "Zaman çizelgesi" : "Timeline"}</p>
          <div className="mt-2 space-y-2.5">
            {timeline.map((t) => (
              <div key={t.label} className="flex items-center justify-between rounded-lg border border-border bg-muted/20 px-3 py-2 text-[12.5px]">
                <span className="font-medium">{t.label}</span>
                <span className="tnum text-muted-foreground">{formatDate(t.at as string, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
              </div>
            ))}
          </div>
        </div>

        {log.errorReason && (
          <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
            <p className="text-[12px] font-semibold text-destructive">{lang === "tr" ? "Hata nedeni" : "Error reason"}</p>
            <p className="mt-1 text-[12.5px] text-destructive/90">{log.errorReason[lang]}</p>
          </div>
        )}
      </div>
    </div>
  );
}
