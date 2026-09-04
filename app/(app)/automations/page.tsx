"use client";

import { useState } from "react";
import { Zap, Plus, ArrowUpRight, GitBranch, Clock, Mail, Play, MessageCircle, MessageSquare, ShoppingCart, ShieldCheck } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { cn, formatUsd } from "@/lib/utils";
import { automations, type Automation, type FlowStepKind } from "@/lib/demo/data";
import type { L } from "@/lib/i18n/config";

const STEP_DOT: Record<FlowStepKind, string> = {
  trigger: "var(--color-primary)",
  email: "var(--color-chip-open)",
  sms: "var(--color-chip-click)",
  whatsapp: "var(--color-success)",
  wait: "var(--color-border)",
  condition: "var(--color-warning)",
  purchase_check: "var(--color-chip-revenue)",
  consent_check: "var(--color-chip-deliver)",
};

const STEP_ICON: Record<FlowStepKind, typeof Play> = {
  trigger: Play,
  email: Mail,
  sms: MessageCircle,
  whatsapp: MessageSquare,
  wait: Clock,
  condition: GitBranch,
  purchase_check: ShoppingCart,
  consent_check: ShieldCheck,
} as const;

const STEP_LABEL: Record<FlowStepKind, L> = {
  trigger: { tr: "Tetikleyici", en: "Trigger" },
  email: { tr: "E-posta", en: "Email" },
  sms: { tr: "SMS", en: "SMS" },
  whatsapp: { tr: "WhatsApp", en: "WhatsApp" },
  wait: { tr: "Bekleme", en: "Wait" },
  condition: { tr: "Koşul", en: "Condition" },
  purchase_check: { tr: "Satın alma kontrolü", en: "Purchase check" },
  consent_check: { tr: "Onay kontrolü", en: "Consent check" },
};

export default function AutomationsPage() {
  const { t, lang } = useLang();
  const [selected, setSelected] = useState<string>(automations[0].id);
  const active = automations.find((a) => a.id === selected) ?? automations[0];

  const totalRevenue = automations.reduce((s, a) => s + a.revenue, 0);
  const totalInFlow = automations.reduce((s, a) => s + a.inFlow, 0);
  const activeCount = automations.filter((a) => a.active).length;

  const meta = [
    { l: lang === "tr" ? "Aktif akış" : "Active flows", v: `${activeCount}/${automations.length}`, c: "var(--color-chip-open)" },
    { l: lang === "tr" ? "Akıştaki kişi" : "In flow", v: totalInFlow.toLocaleString("en-US"), c: "var(--color-chip-click)" },
    { l: lang === "tr" ? "Otomasyon geliri" : "Automation revenue", v: formatUsd(totalRevenue), c: "var(--color-chip-revenue)" },
    { l: lang === "tr" ? "Ort. dönüşüm" : "Avg conversion", v: `${(automations.reduce((s, a) => s + a.conversion, 0) / automations.length).toFixed(1)}%`, c: "var(--color-chip-deliver)" },
  ];

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{lang === "tr" ? "Otomasyonlar" : "Automations"}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr" ? "Uyurken çalışan akışlar — bir kez kur, sürekli kazan." : "Flows that work while you sleep — set once, earn forever."}
          </p>
        </div>
        <button className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90">
          <Plus className="h-4 w-4" />
          {lang === "tr" ? "Akış oluştur" : "Create flow"}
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
            <p className="tnum mt-2.5 text-[24px] font-bold leading-none">{s.v}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        {/* Flow list */}
        <div className="space-y-3">
          {automations.map((a) => {
            const on = a.id === selected;
            return (
              <button
                key={a.id}
                onClick={() => setSelected(a.id)}
                className={cn(
                  "w-full rounded-2xl border bg-card p-4 text-left shadow-soft transition-colors",
                  on ? "border-primary/40 ring-1 ring-primary/20" : "border-border hover:bg-muted/40",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[14px] font-semibold">
                    <Zap className="h-4 w-4 text-[color:var(--color-chip-click)]" />
                    {t(a.name)}
                  </span>
                  <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold", a.active ? "bg-success/10 text-success" : "bg-muted text-muted-foreground")}>
                    <span className={cn("h-1.5 w-1.5 rounded-full", a.active ? "bg-success" : "bg-muted-foreground/40")} />
                    {a.active ? (lang === "tr" ? "Aktif" : "Active") : (lang === "tr" ? "Pasif" : "Paused")}
                  </span>
                </div>
                <p className="mt-1 text-[11.5px] text-muted-foreground">{t(a.trigger)}</p>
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
              </button>
            );
          })}
        </div>

        {/* Flow detail */}
        <FlowDetail flow={active} lang={lang} t={t} />
      </div>
    </div>
  );
}

function FlowDetail({
  flow,
  lang,
  t,
}: {
  flow: Automation;
  lang: "tr" | "en";
  t: (v: { tr: string; en: string }) => string;
}) {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Zap className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold tracking-tight">{t(flow.name)}</h2>
            <p className="text-xs text-muted-foreground">{t(flow.trigger)}</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-[12px] font-medium">
            <span className="tnum">{flow.inFlow.toLocaleString("en-US")}</span>
            {lang === "tr" ? "kişi akışta" : "in flow"}
          </span>
        </div>

        {/* vertical flow */}
        <div className="mt-6 space-y-0">
          {flow.steps.map((step, i) => {
            const I = STEP_ICON[step.kind];
            return (
              <div key={i} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-card" style={{ color: STEP_DOT[step.kind] }}>
                    <I className="h-4 w-4" />
                  </span>
                  {i < flow.steps.length - 1 && <span className="my-1 w-px flex-1 bg-border" style={{ minHeight: 28 }} />}
                </div>
                <div className={cn("pb-5", i === flow.steps.length - 1 && "pb-0")}>
                  <p className="text-[14px] font-semibold leading-tight">{t(step.label)}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground">
                    {t(STEP_LABEL[step.kind])}
                    {step.rate != null && (
                      <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10.5px] font-semibold text-success">
                        <ArrowUpRight className="h-2.5 w-2.5" />{step.rate}% {step.kind === "sms" || step.kind === "whatsapp" ? (lang === "tr" ? "tıklama" : "click") : lang === "tr" ? "açılma" : "open"}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { l: lang === "tr" ? "Dönüşüm" : "Conversion", v: `${flow.conversion}%` },
          { l: lang === "tr" ? "Akıştaki kişi" : "In flow", v: flow.inFlow.toLocaleString("en-US") },
          { l: lang === "tr" ? "Gelir" : "Revenue", v: formatUsd(flow.revenue) },
        ].map((m) => (
          <div key={m.l} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="text-[11.5px] text-muted-foreground">{m.l}</p>
            <p className="tnum mt-1.5 text-xl font-bold leading-none">{m.v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
