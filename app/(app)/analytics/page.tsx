"use client";

import { useMemo, useState } from "react";
import { Download, TrendingUp } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";
import { cn, formatUsd, formatCompact, formatRate, formatDate } from "@/lib/utils";
import { AreaChart, Funnel, SegmentedBar } from "@/components/app/charts";
import { channelStats, growth, type Channel } from "@/lib/demo/data";

type RangeKey = "7d" | "30d" | "90d" | "year";
const RANGES: { key: RangeKey; tr: string; en: string; multiplier: number }[] = [
  { key: "7d", tr: "Son 7 gün", en: "Last 7 days", multiplier: 0.24 },
  { key: "30d", tr: "Son 30 gün", en: "Last 30 days", multiplier: 1 },
  { key: "90d", tr: "Son 90 gün", en: "Last 90 days", multiplier: 2.8 },
  { key: "year", tr: "Bu yıl", en: "This year", multiplier: 11 },
];

const CHANNEL_LABEL: Record<Channel, string> = { email: "Email", sms: "SMS", whatsapp: "WhatsApp" };

export default function AnalyticsPage() {
  const { lang } = useLang();
  const { campaigns, automations, subscribers } = useStore();
  const [range, setRange] = useState<RangeKey>("30d");
  const mult = RANGES.find((r) => r.key === range)!.multiplier;

  const data = useMemo(() => {
    const campaignRevenueBase = campaigns.reduce((s, c) => s + c.revenue, 0);
    const automationRevenueBase = automations.reduce((s, a) => s + a.revenue, 0);
    const campaignRevenue = campaignRevenueBase * mult;
    const automationRevenue = automationRevenueBase * mult;
    const totalRevenue = campaignRevenue + automationRevenue;

    const totalSent = campaigns.reduce((s, c) => s + c.sent, 0) * mult;
    const totalDelivered = campaigns.reduce((s, c) => s + c.delivered, 0) * mult;
    const totalOpened = campaigns.reduce((s, c) => s + c.opened, 0) * mult;
    const totalClicked = campaigns.reduce((s, c) => s + c.clicked, 0) * mult;

    const activeAovs = subscribers.filter((s) => s.orders > 0).map((s) => s.aov);
    const avgAov = activeAovs.length > 0 ? activeAovs.reduce((s, v) => s + v, 0) / activeAovs.length : 1;
    const estimatedOrders = avgAov > 0 ? totalRevenue / avgAov : 0;
    const conversionRate = totalDelivered > 0 ? (estimatedOrders / totalDelivered) * 100 : 0;

    const repeatStat = channelStats.all.find((s) => s.key === "repeat");

    // Two-series revenue trend, shaped from the existing subscriber-growth curve.
    const weights = growth.map((g, i) => (i === 0 ? g.value : g.value - growth[i - 1].value));
    const weightSum = weights.reduce((s, v) => s + Math.max(v, 0), 0) || 1;
    const campaignTrend = weights.map((w) => (Math.max(w, 0) / weightSum) * campaignRevenue);
    const automationTrend = weights.map((w) => (Math.max(w, 0) / weightSum) * automationRevenue);

    const byChannel = (["email", "sms", "whatsapp"] as Channel[]).map((ch) => {
      const rows = campaigns.filter((c) => c.channel === ch);
      const delivered = rows.reduce((s, c) => s + c.delivered, 0) * mult;
      const revenue = rows.reduce((s, c) => s + c.revenue, 0) * mult;
      const orders = avgAov > 0 ? revenue / avgAov : 0;
      const conversion = delivered > 0 ? (orders / delivered) * 100 : 0;
      return { channel: ch, delivered, conversion, revenue };
    });

    const topCampaigns = [...campaigns]
      .filter((c) => c.sent > 0)
      .map((c) => {
        const sent = c.sent * mult;
        const revenue = c.revenue * mult;
        const cost = sent * 0.05; // demo-only assumed cost per send, for an illustrative ROAS
        const orders = avgAov > 0 ? revenue / avgAov : 0;
        return { ...c, scaledSent: sent, scaledRevenue: revenue, orders, roas: cost > 0 ? revenue / cost : 0 };
      })
      .sort((a, b) => b.scaledRevenue - a.scaledRevenue)
      .slice(0, 5);

    const topAutomations = [...automations]
      .map((a) => ({ ...a, scaledRevenue: a.revenue * mult, scaledInFlow: Math.round(a.inFlow * mult), completed: Math.round(a.inFlow * mult * (a.conversion / 100)) }))
      .sort((a, b) => b.scaledRevenue - a.scaledRevenue)
      .slice(0, 4);

    const funnelSteps = [
      { label: lang === "tr" ? "Gönderildi" : "Sent", value: totalSent, pct: 100, color: "var(--color-chip-open)" },
      { label: lang === "tr" ? "Teslim edildi" : "Delivered", value: totalDelivered, pct: totalSent > 0 ? Math.round((totalDelivered / totalSent) * 100) : 0, color: "var(--color-chip-deliver)" },
      { label: lang === "tr" ? "Açıldı" : "Opened", value: totalOpened, pct: totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 0, color: "var(--color-chip-click)" },
      { label: lang === "tr" ? "Tıklandı" : "Clicked", value: totalClicked, pct: totalSent > 0 ? Math.round((totalClicked / totalSent) * 100) : 0, color: "var(--color-chip-bounce)" },
      { label: lang === "tr" ? "Satın aldı" : "Purchased", value: estimatedOrders, pct: totalSent > 0 ? Math.round((estimatedOrders / totalSent) * 100) : 0, color: "var(--color-chip-revenue)" },
    ];

    return {
      campaignRevenue, automationRevenue, totalRevenue, totalSent, totalDelivered, totalOpened, totalClicked,
      estimatedOrders, conversionRate, repeatStat, avgAov, campaignTrend, automationTrend, byChannel,
      topCampaigns, topAutomations, funnelSteps,
    };
  }, [campaigns, automations, subscribers, mult, lang]);

  function exportCsv() {
    const header = ["Kampanya", "Kanal", "Gönderim", "Gelir", "ROAS"];
    const lines = data.topCampaigns.map((c) => [c.name, CHANNEL_LABEL[c.channel], Math.round(c.scaledSent), Math.round(c.scaledRevenue), c.roas.toFixed(2)].join(","));
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analitik-${range}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  const kpis = [
    { l: lang === "tr" ? "Engage Kaynaklı Gelir" : "Engage-driven revenue", v: formatUsd(data.totalRevenue) },
    { l: lang === "tr" ? "Kampanya Geliri" : "Campaign revenue", v: formatUsd(data.campaignRevenue) },
    { l: lang === "tr" ? "Otomasyon Geliri" : "Automation revenue", v: formatUsd(data.automationRevenue) },
    { l: lang === "tr" ? "Dönüşüm Oranı" : "Conversion rate", v: formatRate(data.conversionRate) },
    { l: lang === "tr" ? "Tekrar Satın Alma" : "Repeat purchase", v: data.repeatStat?.value ?? "—" },
    { l: lang === "tr" ? "Ort. Sipariş Değeri" : "Avg order value", v: formatUsd(data.avgAov) },
  ];

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{lang === "tr" ? "Analitik" : "Analytics"}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr" ? "Engage'in gelire etkisi — tek bakışta." : "Engage's revenue impact — at a glance."}
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-0.5">
            {RANGES.map((r) => (
              <button
                key={r.key}
                onClick={() => setRange(r.key)}
                className={cn("rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors", range === r.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                {lang === "tr" ? r.tr : r.en}
              </button>
            ))}
          </div>
          <button
            onClick={exportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Download className="h-3.5 w-3.5 text-muted-foreground" />
            CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {kpis.map((k) => (
          <div key={k.l} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="text-[12px] font-medium leading-tight text-muted-foreground">{k.l}</p>
            <p className="tnum mt-2.5 text-[20px] font-bold leading-none">{k.v}</p>
          </div>
        ))}
      </div>

      {/* İletişim KPI */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { l: lang === "tr" ? "Gönderilen" : "Sent", v: formatCompact(data.totalSent) },
          { l: lang === "tr" ? "Teslim Edilen" : "Delivered", v: formatCompact(data.totalDelivered) },
          { l: lang === "tr" ? "Açılan" : "Opened", v: formatCompact(data.totalOpened) },
          { l: lang === "tr" ? "Tıklanan" : "Clicked", v: formatCompact(data.totalClicked) },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-border bg-muted/20 p-3 text-center">
            <p className="tnum text-lg font-bold leading-none">{s.v}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">{s.l}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Gelir Trendi" : "Revenue Trend"}</h3>
            <TrendingUp className="h-4 w-4 text-success" />
          </div>
          <div className="mt-3">
            <p className="text-[11px] font-medium text-muted-foreground">{lang === "tr" ? "Kampanya" : "Campaign"}</p>
            <AreaChart data={data.campaignTrend} labels={growth.map((g) => g.label)} color="var(--color-primary)" height={110} />
          </div>
          <div className="mt-2">
            <p className="text-[11px] font-medium text-muted-foreground">{lang === "tr" ? "Otomasyon" : "Automation"}</p>
            <AreaChart data={data.automationTrend} labels={growth.map((g) => g.label)} color="var(--color-chip-revenue)" height={110} />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Kanal Performansı" : "Channel Performance"}</h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                  <th className="pb-2 font-medium">{lang === "tr" ? "Kanal" : "Channel"}</th>
                  <th className="pb-2 text-right font-medium">{lang === "tr" ? "Teslim" : "Delivered"}</th>
                  <th className="pb-2 text-right font-medium">{lang === "tr" ? "Dönüşüm" : "Conversion"}</th>
                  <th className="pb-2 text-right font-medium">{lang === "tr" ? "Gelir" : "Revenue"}</th>
                </tr>
              </thead>
              <tbody>
                {data.byChannel.map((c) => (
                  <tr key={c.channel} className="border-t border-border/60">
                    <td className="py-2 font-medium">{CHANNEL_LABEL[c.channel]}</td>
                    <td className="py-2 text-right tabular-nums">{formatCompact(c.delivered)}</td>
                    <td className="py-2 text-right tabular-nums">{formatRate(c.conversion)}</td>
                    <td className="py-2 text-right tabular-nums font-medium text-success">{formatUsd(c.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Gelir Kaynağı" : "Revenue Source"}</h3>
          <SegmentedBar
            className="mt-4"
            segments={[
              { label: lang === "tr" ? "Kampanya" : "Campaign", value: Math.round((data.campaignRevenue / (data.totalRevenue || 1)) * 100), color: "var(--color-primary)" },
              { label: lang === "tr" ? "Otomasyon" : "Automation", value: Math.round((data.automationRevenue / (data.totalRevenue || 1)) * 100), color: "var(--color-chip-revenue)" },
            ]}
          />
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Dönüşüm Hunisi" : "Conversion Funnel"}</h3>
          <div className="mt-4">
            <Funnel steps={data.funnelSteps.map((s) => ({ ...s, value: Math.round(s.value) }))} />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="border-b border-border p-4">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "En İyi Kampanyalar" : "Top Campaigns"}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">{lang === "tr" ? "Kampanya" : "Campaign"}</th>
                <th className="py-2.5 font-medium">{lang === "tr" ? "Kanal" : "Channel"}</th>
                <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Gönderim" : "Sent"}</th>
                <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Açılma" : "Open"}</th>
                <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Tıklama" : "Click"}</th>
                <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Sipariş" : "Orders"}</th>
                <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Gelir" : "Revenue"}</th>
                <th className="px-4 py-2.5 text-right font-medium">ROAS</th>
              </tr>
            </thead>
            <tbody>
              {data.topCampaigns.map((c) => (
                <tr key={c.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-2.5 font-medium">{c.name}</td>
                  <td className="py-2.5 text-muted-foreground">{CHANNEL_LABEL[c.channel]}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatCompact(c.scaledSent)}</td>
                  <td className="py-2.5 text-right tabular-nums">{c.channel === "email" && c.openRate > 0 ? formatRate(c.openRate) : "—"}</td>
                  <td className="py-2.5 text-right tabular-nums">{c.clickRate > 0 ? formatRate(c.clickRate) : "—"}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatCompact(Math.round(c.orders))}</td>
                  <td className="py-2.5 text-right tabular-nums font-medium text-success">{formatUsd(c.scaledRevenue)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums">{c.roas.toFixed(1)}x</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="border-b border-border p-4">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "En İyi Otomasyonlar" : "Top Automations"}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-2.5 font-medium">{lang === "tr" ? "Akış" : "Flow"}</th>
                <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Girdi" : "Entered"}</th>
                <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Tamamladı" : "Completed"}</th>
                <th className="py-2.5 text-right font-medium">{lang === "tr" ? "Dönüşüm" : "Conversion"}</th>
                <th className="px-4 py-2.5 text-right font-medium">{lang === "tr" ? "Gelir" : "Revenue"}</th>
              </tr>
            </thead>
            <tbody>
              {data.topAutomations.map((a) => (
                <tr key={a.id} className="border-b border-border/60 last:border-0">
                  <td className="px-4 py-2.5 font-medium">{a.name[lang]}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatCompact(a.scaledInFlow)}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatCompact(a.completed)}</td>
                  <td className="py-2.5 text-right tabular-nums">{formatRate(a.conversion)}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-medium text-success">{formatUsd(a.scaledRevenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="rounded-2xl border border-dashed border-border bg-card/50 px-5 py-3 text-center text-[11.5px] text-muted-foreground">
        {lang === "tr"
          ? `Değerler demo veri katmanından, seçilen tarih aralığına göre ölçeklendi (${formatDate(new Date())}). Gerçek analitik için sipariş/gelir verinizi bağlayın.`
          : `Values are scaled from the demo data layer for the selected date range (${formatDate(new Date())}). Connect real order/revenue data for production analytics.`}
      </p>
    </div>
  );
}
