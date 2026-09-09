"use client";

import { useEffect, useMemo, useState } from "react";
import { X, MessageSquare, Send, CalendarClock, FlaskConical, ShieldCheck, Info, Save } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { useStore, genId, audienceOptions } from "@/lib/store";
import type { TemplateCategory, Campaign } from "@/lib/demo/data";
import { templateVariables, fillTemplate, allVariablesFilled } from "@/lib/merge-vars";

const CATEGORY_TONE: Record<TemplateCategory, string> = {
  marketing: "bg-primary/10 text-primary",
  utility: "bg-[color:var(--color-chip-deliver)]/10 text-[color:var(--color-chip-deliver)]",
  authentication: "bg-warning/15 text-warning-foreground",
};

const CATEGORY_LABEL: Record<TemplateCategory, { tr: string; en: string }> = {
  marketing: { tr: "Pazarlama", en: "Marketing" },
  utility: { tr: "İşlemsel", en: "Utility" },
  authentication: { tr: "Doğrulama", en: "Authentication" },
};

export function WhatsappComposer({
  open,
  onClose,
  editCampaign,
  initialTemplateId,
}: {
  open: boolean;
  onClose: () => void;
  editCampaign?: Campaign;
  initialTemplateId?: string;
}) {
  const { lang } = useLang();
  const { lists, segments, subscribers, whatsappTemplates, addCampaign, updateCampaign, pushNotification } = useStore();
  const audiences = useMemo(() => audienceOptions(lists, segments, lang), [lists, segments, lang]);
  const approvedTemplates = whatsappTemplates.filter((t) => t.status === "approved" && !t.archived);
  const whatsappConsentRate = subscribers.filter((s) => s.whatsappConsent).length / (subscribers.length || 1);

  const [name, setName] = useState(editCampaign?.name ?? "");
  const [audienceId, setAudienceId] = useState(audiences[0]?.id ?? "");
  const [templateId, setTemplateId] = useState(editCampaign?.templateId ?? initialTemplateId ?? approvedTemplates[0]?.id ?? "");
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [testPhone, setTestPhone] = useState("");
  const [testSent, setTestSent] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const template = whatsappTemplates.find((t) => t.id === templateId) ?? approvedTemplates[0];
  const varKeys = useMemo(() => (template ? templateVariables(template.body) : []), [template]);

  // Reset the variable inputs whenever the selected template changes so
  // stale values from a different template's placeholders don't linger.
  useEffect(() => {
    setVariables({});
  }, [templateId]);

  // The composer stays mounted (open just toggles rendering), so re-sync
  // fields from props each time it opens rather than relying on the
  // useState initializer, which only runs once at mount.
  useEffect(() => {
    if (!open) return;
    setName(editCampaign?.name ?? "");
    setTemplateId(editCampaign?.templateId ?? initialTemplateId ?? approvedTemplates[0]?.id ?? "");
    setTestPhone("");
    setTestSent(false);
    setScheduleDate("");
    setScheduleTime("");
    setError(null);
    setSavedMsg(null);
  }, [open, editCampaign, initialTemplateId]);

  if (!open) return null;

  const audience = audiences.find((a) => a.id === audienceId) ?? audiences[0];
  const recipientCount = audience?.count ?? 0;
  const eligibleCount = Math.round(recipientCount * whatsappConsentRate);
  const filledBody = template ? fillTemplate(template.body, variables) : "";
  const allVarsFilled = allVariablesFilled(varKeys, variables);

  function validateForSend(): string | null {
    if (!name.trim()) return lang === "tr" ? "Kampanya adı gerekli." : "Campaign name is required.";
    if (!template) return lang === "tr" ? "Şablon seç." : "Choose a template.";
    if (template.status !== "approved") return lang === "tr" ? "Seçili şablon henüz onaylı değil." : "The selected template isn't approved yet.";
    if (!audience) return lang === "tr" ? "Kitle/segment seç." : "Choose an audience/segment.";
    if (!allVarsFilled) return lang === "tr" ? "Şablondaki tüm değişkenleri doldur." : "Fill in all template variables.";
    return null;
  }

  function build(status: Campaign["status"], date: string): Campaign {
    return {
      id: editCampaign?.id ?? genId("w"),
      name: name.trim() || (lang === "tr" ? "Adsız kampanya" : "Untitled campaign"),
      channel: "whatsapp",
      subject: "",
      message: filledBody,
      templateId: template?.id,
      templateCategory: template?.category,
      type: "campaign",
      audience: { tr: audience?.label ?? "—", en: audience?.label ?? "—" },
      sent: 0,
      openRate: 0,
      clickRate: 0,
      revenue: 0,
      status,
      date,
      delivered: 0,
      opened: 0,
      clicked: 0,
      consentEligible: eligibleCount,
      links: [],
      preview: [],
    };
  }

  function saveDraft() {
    if (!name.trim()) return setError(lang === "tr" ? "Kampanya adı gerekli." : "Campaign name is required.");
    setError(null);
    const c = build("draft", editCampaign?.date ?? new Date().toISOString());
    if (editCampaign) updateCampaign(c.id, c);
    else addCampaign(c);
    setSavedMsg(lang === "tr" ? "Taslak kaydedildi." : "Draft saved.");
  }

  function schedule() {
    const baseError = validateForSend();
    if (baseError) return setError(baseError);
    if (!scheduleDate || !scheduleTime) return setError(lang === "tr" ? "Zamanlama için tarih ve saat seç." : "Pick both a date and a time to schedule.");
    const when = new Date(`${scheduleDate}T${scheduleTime}`);
    if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) {
      return setError(lang === "tr" ? "Zamanlama gelecekte bir tarih olmalı." : "Scheduled time must be in the future.");
    }
    setError(null);
    const c = build("scheduled", when.toISOString());
    if (editCampaign) updateCampaign(c.id, c);
    else addCampaign(c);
    pushNotification(lang === "tr" ? `"${c.name}" zamanlandı.` : `"${c.name}" scheduled.`);
    onClose();
  }

  function sendNow() {
    const baseError = validateForSend();
    if (baseError) return setError(baseError);
    setError(null);
    const c = build("sending", new Date().toISOString());
    if (editCampaign) updateCampaign(c.id, c);
    else addCampaign(c);
    pushNotification(lang === "tr" ? `"${c.name}" gönderime alındı.` : `"${c.name}" is sending.`);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-success/10 text-success">
              <MessageSquare className="h-4.5 w-4.5" />
            </span>
            <h2 className="font-display text-[16px] font-bold tracking-tight">
              {editCampaign ? (lang === "tr" ? "WhatsApp kampanyasını düzenle" : "Edit WhatsApp campaign") : (lang === "tr" ? "Yeni WhatsApp kampanyası" : "New WhatsApp campaign")}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label={lang === "tr" ? "Kapat" : "Close"}
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 24h session window note — the core WhatsApp constraint vs. email/SMS */}
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-border bg-muted/30 p-3 text-[12px] leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
          <p>
            {lang === "tr"
              ? "WhatsApp'ta serbest metin sadece son 24 saatte size yazan kişilere gönderilebilir. Kampanyalar için Meta onaylı bir şablon seçmelisin."
              : "Free-form text only reaches people who messaged you in the last 24h. Campaigns require a Meta-approved template."}
          </p>
        </div>

        <div className="mt-4 space-y-4">
          <Field label={lang === "tr" ? "Kampanya adı" : "Campaign name"}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === "tr" ? "ör. Terk edilmiş sepet — WhatsApp" : "e.g. Abandoned cart — WhatsApp"}
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>

          <Field label={lang === "tr" ? "Kitle / Segment" : "Audience / Segment"}>
            <select
              value={audienceId}
              onChange={(e) => setAudienceId(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {audiences.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label} · {a.count.toLocaleString("tr-TR")}
                </option>
              ))}
            </select>
          </Field>

          <Field label={lang === "tr" ? "Şablon" : "Template"}>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="h-10 w-full rounded-lg border border-input bg-card px-3 font-mono text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {approvedTemplates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            {template && (
              <div className="mt-2.5 space-y-3 rounded-lg border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-2">
                  <span className={cnBadge(CATEGORY_TONE[template.category])}>
                    {CATEGORY_LABEL[template.category][lang]}
                  </span>
                  <span className="label-mono text-muted-foreground" title={lang === "tr" ? "Demo durumu — gerçek Meta onayı değil" : "Demo status — not a real Meta approval"}>
                    {lang === "tr" ? "onaylı (demo)" : "approved (demo)"}
                  </span>
                </div>

                {varKeys.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium text-muted-foreground">{lang === "tr" ? "Değişkenler" : "Variables"}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {varKeys.map((n) => (
                        <label key={n} className="space-y-1">
                          <span className="text-[10.5px] text-muted-foreground">{`{{${n}}}`}</span>
                          <input
                            value={variables[n] ?? ""}
                            onChange={(e) => setVariables((v) => ({ ...v, [n]: e.target.value }))}
                            placeholder={lang === "tr" ? "Değer gir" : "Enter a value"}
                            className="h-9 w-full rounded-md border border-input bg-card px-2 text-[12.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <p className="mb-1 text-[11px] font-medium text-muted-foreground">{lang === "tr" ? "Önizleme" : "Preview"}</p>
                  <p className="rounded-md bg-card p-2.5 text-[12.5px] leading-relaxed text-foreground/90">{filledBody}</p>
                </div>
              </div>
            )}
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">{lang === "tr" ? "Alıcı sayısı" : "Recipient count"}</p>
              <p className="tnum mt-1 text-lg font-bold leading-none">{recipientCount.toLocaleString("tr-TR")}</p>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3 w-3" />
                {lang === "tr" ? "WhatsApp onaylı" : "WhatsApp consent"}
              </p>
              <p className="tnum mt-1 text-lg font-bold leading-none">{eligibleCount.toLocaleString("tr-TR")}</p>
            </div>
          </div>

          <Field label={lang === "tr" ? "Test mesajı gönder" : "Send a test message"}>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={testPhone}
                onChange={(e) => { setTestPhone(e.target.value); setTestSent(false); }}
                placeholder="+90 5xx xxx xx xx"
                className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="button"
                disabled={!testPhone || !template || !allVarsFilled}
                onClick={() => setTestSent(true)}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                {lang === "tr" ? "Test gönder" : "Send test"}
              </button>
            </div>
            {testSent && (
              <p className="mt-1.5 text-[11.5px] text-success">
                {lang === "tr" ? "Demo modda test mesajı \"gönderildi\" olarak işaretlendi." : "Test message marked \"sent\" in demo mode."}
              </p>
            )}
          </Field>

          <Field label={lang === "tr" ? "Zamanla (opsiyonel)" : "Schedule (optional)"}>
            <div className="flex gap-2">
              <input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
              <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </div>
          </Field>

          {error && <p className="text-[12.5px] font-medium text-destructive">{error}</p>}
          {savedMsg && !error && <p className="text-[12.5px] font-medium text-success">{savedMsg}</p>}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <button
            type="button"
            onClick={saveDraft}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Save className="h-4 w-4" />
            {lang === "tr" ? "Taslak kaydet" : "Save draft"}
          </button>
          <button
            type="button"
            onClick={schedule}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            <CalendarClock className="h-4 w-4" />
            {lang === "tr" ? "Zamanla" : "Schedule"}
          </button>
          <button
            type="button"
            onClick={sendNow}
            className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Send className="h-4 w-4" />
            {lang === "tr" ? "Şimdi gönder" : "Send now"}
          </button>
        </div>
      </div>
    </div>
  );
}

function cnBadge(tone: string) {
  return `inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize ${tone}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12.5px] font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}
