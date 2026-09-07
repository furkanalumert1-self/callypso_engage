"use client";

import { useState } from "react";
import { Zap, Plus, ArrowUpRight, GitBranch, Clock, Mail, Play, MessageCircle, MessageSquare, ShoppingCart, ShieldCheck, X, Trash2, Pencil, Pause } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { useStore, genId } from "@/lib/store";
import { cn, formatUsd } from "@/lib/utils";
import type { Automation, FlowStepKind } from "@/lib/demo/data";
import type { L } from "@/lib/i18n/config";

const STEP_KIND_ORDER: FlowStepKind[] = ["trigger", "wait", "condition", "purchase_check", "consent_check", "email", "sms", "whatsapp"];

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
  const { automations, updateAutomation } = useStore();
  const [selected, setSelected] = useState<string>(automations[0].id);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editFlow, setEditFlow] = useState<Automation | undefined>(undefined);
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
        <button
          onClick={() => { setEditFlow(undefined); setEditorOpen(true); }}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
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
        <FlowDetail
          flow={active}
          lang={lang}
          t={t}
          onEdit={() => { setEditFlow(active); setEditorOpen(true); }}
          onToggleActive={() => updateAutomation(active.id, { active: !active.active })}
        />
      </div>

      {editorOpen && <FlowEditorModal flow={editFlow} lang={lang} onClose={() => setEditorOpen(false)} onSaved={(id) => setSelected(id)} />}
    </div>
  );
}

function FlowDetail({
  flow,
  lang,
  t,
  onEdit,
  onToggleActive,
}: {
  flow: Automation;
  lang: "tr" | "en";
  t: (v: { tr: string; en: string }) => string;
  onEdit: () => void;
  onToggleActive: () => void;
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
          <div className="ml-auto flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-[12px] font-medium">
              <span className="tnum">{flow.inFlow.toLocaleString("en-US")}</span>
              {lang === "tr" ? "kişi akışta" : "in flow"}
            </span>
            <button
              onClick={onToggleActive}
              className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors",
                flow.active ? "border-border bg-card text-muted-foreground hover:text-foreground" : "border-success/40 bg-success/10 text-success",
              )}
            >
              {flow.active ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {flow.active ? (lang === "tr" ? "Duraklat" : "Pause") : (lang === "tr" ? "Etkinleştir" : "Activate")}
            </button>
            <button
              onClick={onEdit}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Pencil className="h-3.5 w-3.5" />
              {lang === "tr" ? "Düzenle" : "Edit"}
            </button>
          </div>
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

type EditableStep = { label: string; kind: FlowStepKind; rate?: number };

function FlowEditorModal({
  flow,
  lang,
  onClose,
  onSaved,
}: {
  flow?: Automation;
  lang: "tr" | "en";
  onClose: () => void;
  onSaved: (id: string) => void;
}) {
  const { addAutomation, updateAutomation, pushNotification } = useStore();
  const [name, setName] = useState(flow ? flow.name[lang] : "");
  const [trigger, setTrigger] = useState(flow ? flow.trigger[lang] : "");
  const [steps, setSteps] = useState<EditableStep[]>(
    flow ? flow.steps.map((s) => ({ label: s.label[lang], kind: s.kind, rate: s.rate })) : [{ label: lang === "tr" ? "Tetikleyici" : "Trigger", kind: "trigger" }],
  );
  const [error, setError] = useState<string | null>(null);

  function addStep() {
    setSteps((s) => [...s, { label: "", kind: "wait" }]);
  }

  function removeStep(i: number) {
    setSteps((s) => s.filter((_, idx) => idx !== i));
  }

  function updateStep(i: number, patch: Partial<EditableStep>) {
    setSteps((s) => s.map((step, idx) => (idx === i ? { ...step, ...patch } : step)));
  }

  function save() {
    if (!name.trim()) return setError(lang === "tr" ? "Akış adı gerekli." : "Flow name is required.");
    if (!trigger.trim()) return setError(lang === "tr" ? "Tetikleyici açıklaması gerekli." : "Trigger description is required.");
    if (steps.length === 0 || steps.some((s) => !s.label.trim())) {
      return setError(lang === "tr" ? "Her adımın bir etiketi olmalı." : "Every step needs a label.");
    }
    setError(null);
    const builtSteps = steps.map((s) => ({ label: { tr: s.label, en: s.label }, kind: s.kind, rate: s.rate }));
    if (flow) {
      updateAutomation(flow.id, { name: { tr: name, en: name }, trigger: { tr: trigger, en: trigger }, steps: builtSteps });
      pushNotification(lang === "tr" ? `"${name}" güncellendi.` : `"${name}" updated.`);
      onSaved(flow.id);
    } else {
      const id = genId("a");
      addAutomation({ id, name: { tr: name, en: name }, trigger: { tr: trigger, en: trigger }, active: true, inFlow: 0, conversion: 0, revenue: 0, steps: builtSteps });
      pushNotification(lang === "tr" ? `"${name}" akışı oluşturuldu.` : `"${name}" flow created.`);
      onSaved(id);
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold tracking-tight">
            {flow ? (lang === "tr" ? "Akışı düzenle" : "Edit flow") : (lang === "tr" ? "Yeni akış" : "New flow")}
          </h2>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          <label className="block space-y-1.5">
            <span className="text-[12.5px] font-medium text-foreground">{lang === "tr" ? "Akış adı" : "Flow name"}</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={lang === "tr" ? "ör. Doğum günü" : "e.g. Birthday"} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-[12.5px] font-medium text-foreground">{lang === "tr" ? "Tetikleyici" : "Trigger"}</span>
            <input value={trigger} onChange={(e) => setTrigger(e.target.value)} placeholder={lang === "tr" ? "ör. Doğum gününde" : "e.g. On birthday"} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </label>

          <div>
            <p className="mb-2 text-[12.5px] font-medium text-foreground">{lang === "tr" ? "Adımlar" : "Steps"}</p>
            <div className="space-y-2">
              {steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border border-border bg-muted/20 p-2">
                  <select
                    value={step.kind}
                    onChange={(e) => updateStep(i, { kind: e.target.value as FlowStepKind })}
                    className="h-9 shrink-0 rounded-md border border-input bg-card px-2 text-[12px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {STEP_KIND_ORDER.map((k) => (
                      <option key={k} value={k}>{STEP_LABEL[k][lang]}</option>
                    ))}
                  </select>
                  <input
                    value={step.label}
                    onChange={(e) => updateStep(i, { label: e.target.value })}
                    placeholder={lang === "tr" ? "Adım etiketi" : "Step label"}
                    className="h-9 flex-1 rounded-md border border-input bg-card px-2 text-[12.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button onClick={() => removeStep(i)} aria-label={lang === "tr" ? "Adımı sil" : "Remove step"} className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <button onClick={addStep} className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-primary hover:underline">
              <Plus className="h-3.5 w-3.5" />
              {lang === "tr" ? "Adım ekle" : "Add step"}
            </button>
          </div>

          {error && <p className="text-[12.5px] font-medium text-destructive">{error}</p>}
        </div>

        <button
          onClick={save}
          className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          {flow ? (lang === "tr" ? "Kaydet" : "Save") : (lang === "tr" ? "Oluştur" : "Create")}
        </button>
      </div>
    </div>
  );
}
