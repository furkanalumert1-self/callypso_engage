"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Search, Plus, ArrowUpRight, ArrowRight } from "lucide-react";
import { EmailComposer } from "@/components/app/email-composer";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";
import { cn, formatUsd } from "@/lib/utils";
import { channelStats, type CampaignStatus, type Campaign } from "@/lib/demo/data";

const STATUS_META: Record<CampaignStatus, { tr: string; en: string; tone: string }> = {
  sent: { tr: "gönderildi", en: "sent", tone: "text-success bg-success/10" },
  sending: { tr: "gönderiliyor", en: "sending", tone: "text-info bg-info/10" },
  scheduled: { tr: "zamanlandı", en: "scheduled", tone: "text-warning-foreground bg-warning/15" },
  draft: { tr: "taslak", en: "draft", tone: "text-muted-foreground bg-muted" },
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  return `${d.getUTCDate()} ${d.toLocaleString("tr-TR", { month: "short", timeZone: "UTC" })}`;
}

export default function EmailPage() {
  const { lang } = useLang();
  const { campaigns, emailTemplates } = useStore();
  const [query, setQuery] = useState("");
  const [composerOpen, setComposerOpen] = useState(false);
  const [editCampaign, setEditCampaign] = useState<Campaign | undefined>(undefined);
  const [initialTemplateId, setInitialTemplateId] = useState<string | undefined>(undefined);

  const emailCampaigns = campaigns.filter((c) => c.channel === "email");
  const rows = emailCampaigns.filter(
    (c) => !query || c.name.toLowerCase().includes(query.toLowerCase()) || c.subject.toLowerCase().includes(query.toLowerCase()),
  );

  useEffect(() => {
    const tpl = new URLSearchParams(window.location.search).get("template");
    if (tpl) {
      setInitialTemplateId(tpl);
      setEditCampaign(undefined);
      setComposerOpen(true);
    }
  }, []);

  function openCreate() {
    setEditCampaign(undefined);
    setInitialTemplateId(undefined);
    setComposerOpen(true);
  }

  function openWithTemplate(templateId: string) {
    setEditCampaign(undefined);
    setInitialTemplateId(templateId);
    setComposerOpen(true);
  }

  function openEdit(c: Campaign) {
    if (c.status === "draft") {
      setEditCampaign(c);
      setInitialTemplateId(undefined);
      setComposerOpen(true);
    }
  }

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">Email</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr"
              ? "Email kampanyaları ve şablonlar — kitle ve segmentler diğer kanallarla ortak."
              : "Email campaigns and templates — audiences and segments are shared with other channels."}
          </p>
        </div>
        <button
          onClick={openCreate}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          {lang === "tr" ? "Email kampanyası oluştur" : "Create email campaign"}
        </button>
      </div>

      {/* Summary row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {channelStats.email.map((s) => (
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

      {/* Template library */}
      <div id="templates" className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="border-b border-border p-4">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Şablon kütüphanesi" : "Template library"}</h2>
        </div>
        <div className="grid gap-4 p-4 sm:grid-cols-3">
          {emailTemplates.map((t) => (
            <div key={t.id} className="rounded-xl border border-border bg-muted/20 p-3">
              <p className="text-[13px] font-semibold">{t.name}</p>
              <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">{t.subject}</p>
              <button
                onClick={() => openWithTemplate(t.id)}
                className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
              >
                {lang === "tr" ? "Bu şablonla oluştur" : "Create with this template"} <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Campaigns table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-4">
          <div>
            <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Son email kampanyaları" : "Recent email campaigns"}</h2>
            <Link href="/campaigns?channel=email" className="mt-0.5 inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline">
              {lang === "tr" ? "Tüm kanallardaki kampanyaları gör" : "View campaigns across all channels"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="ml-auto flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === "tr" ? "Email ara…" : "Search email…"}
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
                  <tr
                    key={row.id}
                    onClick={() => openEdit(row)}
                    className={cn("border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50", row.status === "draft" && "cursor-pointer")}
                  >
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                          <Mail className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold leading-tight">{row.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{row.subject}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 text-[13px] text-muted-foreground">{row.audience[lang]}</td>
                    <td className="py-3 text-right"><span className="tnum font-semibold">{row.sent > 0 ? row.sent.toLocaleString("tr-TR") : "—"}</span></td>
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
                    {lang === "tr" ? "Bu aramayla email kampanyası yok." : "No email campaigns match this search."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EmailComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        editCampaign={editCampaign}
        initialTemplateId={initialTemplateId}
      />
    </div>
  );
}
