"use client";

import { useMemo, useState } from "react";
import { X, MessageSquare, Send, CalendarClock, FlaskConical, ShieldCheck, Info } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { cn } from "@/lib/utils";
import { lists, segments, subscribers, whatsappTemplates, type TemplateCategory } from "@/lib/demo/data";

/** Share of sample customers with WhatsApp consent — applied to any audience
 * size to estimate the eligible recipient count. Swap for a real per-segment
 * consent query once a provider is wired. */
const WHATSAPP_CONSENT_RATE = subscribers.filter((s) => s.whatsappConsent).length / subscribers.length;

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

export function WhatsappComposer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useLang();
  const audiences = useMemo(
    () => [
      ...lists.map((l) => ({ id: l.id, label: l.name[lang], count: l.count })),
      ...segments.map((s) => ({ id: s.id, label: s.name[lang], count: s.count })),
    ],
    [lang],
  );
  const approvedTemplates = whatsappTemplates.filter((t) => t.status === "approved");

  const [name, setName] = useState("");
  const [audienceId, setAudienceId] = useState(audiences[0]?.id ?? "");
  const [templateId, setTemplateId] = useState(approvedTemplates[0]?.id ?? "");
  const [testPhone, setTestPhone] = useState("");
  const [testSent, setTestSent] = useState(false);

  if (!open) return null;

  const audience = audiences.find((a) => a.id === audienceId) ?? audiences[0];
  const template = whatsappTemplates.find((t) => t.id === templateId) ?? approvedTemplates[0];
  const recipientCount = audience?.count ?? 0;
  const eligibleCount = Math.round(recipientCount * WHATSAPP_CONSENT_RATE);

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
              {lang === "tr" ? "Yeni WhatsApp kampanyası" : "New WhatsApp campaign"}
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
                  {a.label} · {a.count.toLocaleString("en-US")}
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
              <div className="mt-2.5 rounded-lg border border-border bg-muted/30 p-3">
                <div className="flex items-center gap-2">
                  <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize", CATEGORY_TONE[template.category])}>
                    {CATEGORY_LABEL[template.category][lang]}
                  </span>
                  <span className="label-mono text-muted-foreground">{lang === "tr" ? "onaylı" : "approved"}</span>
                </div>
                <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/90">{template.body}</p>
              </div>
            )}
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">{lang === "tr" ? "Alıcı sayısı" : "Recipient count"}</p>
              <p className="tnum mt-1 text-lg font-bold leading-none">{recipientCount.toLocaleString("en-US")}</p>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3 w-3" />
                {lang === "tr" ? "WhatsApp onaylı" : "WhatsApp consent"}
              </p>
              <p className="tnum mt-1 text-lg font-bold leading-none">{eligibleCount.toLocaleString("en-US")}</p>
            </div>
          </div>

          <Field label={lang === "tr" ? "Test mesajı gönder" : "Send a test message"}>
            <div className="flex gap-2">
              <input
                value={testPhone}
                onChange={(e) => { setTestPhone(e.target.value); setTestSent(false); }}
                placeholder="+90 5xx xxx xx xx"
                className="h-10 flex-1 rounded-lg border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="button"
                disabled={!testPhone || !template}
                onClick={() => setTestSent(true)}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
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
        </div>

        <div className="mt-6 flex items-center gap-2 border-t border-border pt-4">
          <button
            type="button"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-card text-[13px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            <CalendarClock className="h-4 w-4" />
            {lang === "tr" ? "Zamanla" : "Schedule"}
          </button>
          <button
            type="button"
            className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
          >
            <Send className="h-4 w-4" />
            {lang === "tr" ? "Şimdi gönder" : "Send now"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12.5px] font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}
