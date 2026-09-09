"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Search, Plus, ShieldCheck, ArrowUpRight, ArrowRight, CheckCircle2, Clock, XCircle } from "lucide-react";
import { WhatsappComposer } from "@/components/app/whatsapp-composer";
import { useLang } from "@/components/i18n/language-provider";
import { cn, formatUsd } from "@/lib/utils";
import { channelStats, type CampaignStatus, type TemplateStatus, type Campaign } from "@/lib/demo/data";
import { useStore } from "@/lib/store";

const STATUS_META: Record<CampaignStatus, { tr: string; en: string; tone: string }> = {
  sent: { tr: "gönderildi", en: "sent", tone: "text-success bg-success/10" },
  sending: { tr: "gönderiliyor", en: "sending", tone: "text-info bg-info/10" },
  scheduled: { tr: "zamanlandı", en: "scheduled", tone: "text-warning-foreground bg-warning/15" },
  draft: { tr: "taslak", en: "draft", tone: "text-muted-foreground bg-muted" },
};

const TEMPLATE_STATUS_META: Record<TemplateStatus, { tr: string; en: string; tone: string; icon: typeof CheckCircle2 }> = {
  approved: { tr: "onaylı (demo)", en: "approved (demo)", tone: "text-success bg-success/10", icon: CheckCircle2 },
  pending: { tr: "incelemede", en: "pending", tone: "text-warning-foreground bg-warning/15", icon: Clock },
  rejected: { tr: "reddedildi", en: "rejected", tone: "text-destructive bg-destructive/10", icon: XCircle },
};

const CATEGORY_LABEL: Record<string, { tr: string; en: string }> = {
  marketing: { tr: "Pazarlama", en: "Marketing" },
  utility: { tr: "İşlemsel", en: "Utility" },
  authentication: { tr: "Doğrulama", en: "Authentication" },
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${d.toLocaleString("tr-TR", { month: "short", timeZone: "UTC" })}`;
}

export default function WhatsappPage() {
  const { lang } = useLang();
  const { campaigns, subscribers, whatsappTemplates } = useStore();
  const [query, setQuery] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [editCampaign, setEditCampaign] = useState<Campaign | undefined>(undefined);
  const [initialTemplateId, setInitialTemplateId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const tplId = new URLSearchParams(window.location.search).get("template");
    const tpl = tplId ? whatsappTemplates.find((t) => t.id === tplId && t.status === "approved") : undefined;
    if (tpl) {
      setInitialTemplateId(tpl.id);
      setEditCampaign(undefined);
      setComposerOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openCreate() {
    setEditCampaign(undefined);
    setInitialTemplateId(undefined);
    setComposerOpen(true);
  }

  function openEdit(c: Campaign) {
    if (c.status !== "draft") return;
    setEditCampaign(c);
    setInitialTemplateId(undefined);
    setComposerOpen(true);
  }

  const waCampaigns = campaigns.filter((c) => c.channel === "whatsapp");
  const rows = waCampaigns.filter(
    (c) => !query || c.name.toLowerCase().includes(query.toLowerCase()) || (c.message ?? "").toLowerCase().includes(query.toLowerCase()),
  );

  const waConsentCount = subscribers.filter((s) => s.whatsappConsent).length;
  const consentRate = Math.round((waConsentCount / subscribers.length) * 100);

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">WhatsApp</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr"
              ? "WhatsApp kampanyaları ve şablonlar — kitle ve segmentler diğer kanallarla ortak."
              : "WhatsApp campaigns and templates — audiences and segments are shared with other channels."}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          {lang === "tr" ? "WhatsApp kampanyası oluştur" : "Create WhatsApp campaign"}
        </button>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {channelStats.whatsapp.map((s) => (
          <div key={s.key} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
              <p className="text-[12.5px] font-medium text-muted-foreground">{lang === "tr" ? s.label.tr : s.label.en}</p>
            </div>
            <div className="mt-2.5 flex items-end justify-between">
              <p className="tnum text-[24px] font-bold leading-none">{s.value}</p>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-success">
                <ArrowUpRight className="h-3 w-3" />{s.delta.toFixed(1)}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Consent banner */}
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-success/10 text-success">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold">{lang === "tr" ? "WhatsApp onayı" : "WhatsApp consent"}</p>
          <p className="text-xs text-muted-foreground">
            {lang === "tr" ? "Örnek kitlenin" : "Of the sample audience,"} <span className="tnum font-semibold text-foreground">{consentRate}%</span>{" "}
            {lang === "tr" ? "WhatsApp mesajı almayı onayladı." : "has consented to receive WhatsApp messages."}
          </p>
        </div>
      </div>

      {/* Template library — the WhatsApp-specific approval workflow */}
      <div id="templates" className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="border-b border-border p-4">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Şablon kütüphanesi" : "Template library"}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {lang === "tr"
              ? "İş hesabı başlatan mesajlar için Meta onaylı şablon zorunludur."
              : "Business-initiated messages require a Meta-approved template."}
          </p>
          <p className="mt-1.5 text-[11px] text-warning-foreground">
            {lang === "tr"
              ? "\"Onaylı (demo)\" durumları bu kutuda simüle edilmiştir — WhatsApp Business hesabı bağlanmadığı sürece Meta tarafından gerçekten onaylanmamıştır."
              : "\"Approved (demo)\" statuses here are simulated — none are actually Meta-approved until a WhatsApp Business account is connected."}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="label-mono py-2.5 pl-4 font-medium text-muted-foreground">{lang === "tr" ? "Şablon" : "Template"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Kategori" : "Category"}</th>
                <th className="label-mono py-2.5 pr-4 text-right font-medium text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              {whatsappTemplates.map((t) => {
                const st = TEMPLATE_STATUS_META[t.status];
                const StIcon = st.icon;
                return (
                  <tr key={t.id} className="border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50">
                    <td className="py-3 pl-4">
                      <p className="font-mono text-[12.5px] font-semibold leading-tight">{t.name}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{t.body}</p>
                    </td>
                    <td className="py-3">
                      <span className="inline-flex rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                        {CATEGORY_LABEL[t.category][lang]}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-right">
                      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize", st.tone)}>
                        <StIcon className="h-3 w-3" />
                        {lang === "tr" ? st.tr : st.en}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Campaigns table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Son WhatsApp kampanyaları" : "Recent WhatsApp campaigns"}</h2>
            <Link href="/campaigns?channel=whatsapp" className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
              {lang === "tr" ? "Tüm kanallardaki kampanyaları gör" : "View campaigns across all channels"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="ml-auto flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === "tr" ? "WhatsApp ara…" : "Search WhatsApp…"}
              className="w-40 bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="label-mono py-2.5 pl-4 font-medium text-muted-foreground">{lang === "tr" ? "Kampanya" : "Campaign"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Kitle" : "Audience"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Gönderildi" : "Sent"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Onaylı alıcı" : "Eligible"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Tıklama" : "Click"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Gelir" : "Revenue"}</th>
                <th className="label-mono py-2.5 pr-4 text-right font-medium text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const st = STATUS_META[row.status];
                return (
                  <tr
                    key={row.id}
                    onClick={() => openEdit(row)}
                    className={cn("border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50", row.status === "draft" && "cursor-pointer")}
                  >
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-success/10 text-success">
                          <MessageSquare className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold leading-tight">{row.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{row.message}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-[13px] text-muted-foreground">{row.audience[lang]}</td>
                    <td className="py-3 text-right"><span className="tnum font-semibold">{row.sent > 0 ? row.sent.toLocaleString("tr-TR") : "—"}</span></td>
                    <td className="py-3 text-right"><span className="tnum">{row.consentEligible ? row.consentEligible.toLocaleString("tr-TR") : "—"}</span></td>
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
                    {lang === "tr" ? "Bu aramayla WhatsApp kampanyası yok." : "No WhatsApp campaigns match this search."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 px-5 py-4 text-sm text-muted-foreground">
        <MessageSquare className="h-4 w-4 text-success" />
        {lang === "tr"
          ? "WhatsApp bir kanal — kitleler, segmentler ve otomasyon akışları diğer kanallarla ortak. Bir WhatsApp Business sağlayıcısı (Meta Cloud API, Netgsm, 360dialog…) bağlanınca gerçek gönderim başlar."
          : "WhatsApp is a channel — audiences, segments and automation flows are shared with other channels. Connect a WhatsApp Business provider (Meta Cloud API, Netgsm, 360dialog…) to send for real."}
      </div>

      <WhatsappComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        editCampaign={editCampaign}
        initialTemplateId={initialTemplateId}
      />
    </div>
  );
}
