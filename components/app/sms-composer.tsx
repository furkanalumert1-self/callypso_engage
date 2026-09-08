"use client";

import { useEffect, useMemo, useState } from "react";
import { X, MessageCircle, Send, CalendarClock, FlaskConical, ShieldCheck, Save } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { useStore, genId, audienceOptions } from "@/lib/store";
import type { Campaign } from "@/lib/demo/data";
import { templateVariables, fillTemplate, allVariablesFilled } from "@/lib/merge-vars";

/** GSM-7 default alphabet check — Turkish diacritics (ğüşöçı) fall back to
 * Unicode SMS (70 chars/segment) like real carriers do. */
const GSM7 = /^[A-Za-z0-9 \r\n@£$¥èéùìòÇØøÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ!"#¤%&'()*+,\-./:;<=>?¡ÄÖÑÜ§¿äöñüà^{}\\[~\]|€]*$/;

function estimateSegments(message: string) {
  if (!message) return 0;
  const gsm7 = GSM7.test(message);
  const single = gsm7 ? 160 : 70;
  const multi = gsm7 ? 153 : 67;
  if (message.length <= single) return 1;
  return Math.ceil(message.length / multi);
}

export function SmsComposer({
  open,
  onClose,
  editCampaign,
  initialMessage,
}: {
  open: boolean;
  onClose: () => void;
  editCampaign?: Campaign;
  initialMessage?: string;
}) {
  const { lang } = useLang();
  const { lists, segments, subscribers, addCampaign, updateCampaign, pushNotification } = useStore();
  const audiences = useMemo(() => audienceOptions(lists, segments, lang), [lists, segments, lang]);
  const smsConsentRate = subscribers.filter((s) => s.smsConsent).length / (subscribers.length || 1);

  const [name, setName] = useState(editCampaign?.name ?? "");
  const [audienceId, setAudienceId] = useState(audiences[0]?.id ?? "");
  const [sender, setSender] = useState(editCampaign?.senderId ?? "URBANCASE");
  const [message, setMessage] = useState(editCampaign?.message ?? initialMessage ?? "");
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [testPhone, setTestPhone] = useState("");
  const [testSent, setTestSent] = useState(false);
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // The composer stays mounted (open just toggles rendering), so re-sync
  // fields from props each time it opens rather than relying on the
  // useState initializer, which only runs once at mount.
  useEffect(() => {
    if (!open) return;
    setName(editCampaign?.name ?? "");
    setSender(editCampaign?.senderId ?? "URBANCASE");
    setMessage(editCampaign?.message ?? initialMessage ?? "");
    setVariables({});
    setTestPhone("");
    setTestSent(false);
    setScheduleDate("");
    setScheduleTime("");
    setError(null);
    setSavedMsg(null);
  }, [open, editCampaign, initialMessage]);

  if (!open) return null;

  const audience = audiences.find((a) => a.id === audienceId) ?? audiences[0];
  const recipientCount = audience?.count ?? 0;
  const eligibleCount = Math.round(recipientCount * smsConsentRate);
  const varKeys = templateVariables(message);
  const allVarsFilled = allVariablesFilled(varKeys, variables);
  const filledMessage = fillTemplate(message, variables);
  const charCount = filledMessage.length;
  const segCount = estimateSegments(filledMessage);

  function validateForSend(): string | null {
    if (!name.trim()) return lang === "tr" ? "Kampanya adı gerekli." : "Campaign name is required.";
    if (!message.trim()) return lang === "tr" ? "Mesaj gerekli." : "Message is required.";
    if (!audience) return lang === "tr" ? "Kitle/segment seç." : "Choose an audience/segment.";
    if (!allVarsFilled) return lang === "tr" ? "Şablondaki tüm değişkenleri doldur." : "Fill in all template variables.";
    return null;
  }

  function build(status: Campaign["status"], date: string): Campaign {
    return {
      id: editCampaign?.id ?? genId("s"),
      name: name.trim() || (lang === "tr" ? "Adsız kampanya" : "Untitled campaign"),
      channel: "sms",
      subject: "",
      message: filledMessage.trim(),
      senderId: sender.trim(),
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
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[color:var(--color-chip-click)]/10 text-[color:var(--color-chip-click)]">
              <MessageCircle className="h-4.5 w-4.5" />
            </span>
            <h2 className="font-display text-[16px] font-bold tracking-tight">
              {editCampaign ? (lang === "tr" ? "SMS kampanyasını düzenle" : "Edit SMS campaign") : (lang === "tr" ? "Yeni SMS kampanyası" : "New SMS campaign")}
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

        <div className="mt-5 space-y-4">
          <Field label={lang === "tr" ? "Kampanya adı" : "Campaign name"}>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === "tr" ? "ör. Flaş indirim — SMS" : "e.g. Flash sale — SMS"}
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

          <Field label={lang === "tr" ? "Gönderen" : "Sender"}>
            <input
              value={sender}
              onChange={(e) => setSender(e.target.value.toUpperCase().slice(0, 11))}
              placeholder="URBANCASE"
              className="h-10 w-full rounded-lg border border-input bg-card px-3 font-mono text-sm uppercase placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </Field>

          <Field label={lang === "tr" ? "Mesaj" : "Message"}>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder={lang === "tr" ? "Mesajını yaz…" : "Write your message…"}
              className="w-full resize-none rounded-lg border border-input bg-card p-3 text-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-muted-foreground">
              <span className="tnum">{charCount} {lang === "tr" ? "karakter" : "characters"}</span>
              <span className="tnum">{segCount} {lang === "tr" ? "SMS parçası (tahmini)" : "SMS segment(s), est."}</span>
            </div>
          </Field>

          {varKeys.length > 0 && (
            <Field label={lang === "tr" ? "Değişkenler" : "Variables"}>
              <div className="grid grid-cols-2 gap-2">
                {varKeys.map((k) => (
                  <label key={k} className="space-y-1">
                    <span className="text-[10.5px] text-muted-foreground">{`{{${k}}}`}</span>
                    <input
                      value={variables[k] ?? ""}
                      onChange={(e) => setVariables((v) => ({ ...v, [k]: e.target.value }))}
                      placeholder={lang === "tr" ? "Değer gir" : "Enter a value"}
                      className="h-9 w-full rounded-md border border-input bg-card px-2 text-[12.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                  </label>
                ))}
              </div>
              <div className="mt-2 rounded-md bg-muted/30 p-2.5 text-[12px] leading-relaxed text-foreground/90">{filledMessage}</div>
              {!allVarsFilled && <p className="mt-1.5 text-[11px] text-muted-foreground">{lang === "tr" ? "Test/zamanlama/gönderim için tüm değişkenler doldurulmalı." : "All variables must be filled to test, schedule, or send."}</p>}
            </Field>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">{lang === "tr" ? "Alıcı sayısı" : "Recipient count"}</p>
              <p className="tnum mt-1 text-lg font-bold leading-none">{recipientCount.toLocaleString("tr-TR")}</p>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3 w-3" />
                {lang === "tr" ? "SMS onaylı (İYS)" : "SMS consent (İYS)"}
              </p>
              <p className="tnum mt-1 text-lg font-bold leading-none">{eligibleCount.toLocaleString("tr-TR")}</p>
            </div>
          </div>

          <Field label={lang === "tr" ? "Test SMS gönder" : "Send a test SMS"}>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={testPhone}
                onChange={(e) => { setTestPhone(e.target.value); setTestSent(false); }}
                placeholder="+90 5xx xxx xx xx"
                className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="button"
                disabled={!testPhone || !message || !allVarsFilled}
                onClick={() => setTestSent(true)}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
              >
                <FlaskConical className="h-3.5 w-3.5" />
                {lang === "tr" ? "Test gönder" : "Send test"}
              </button>
            </div>
            {testSent && (
              <p className="mt-1.5 text-[11.5px] text-success">
                {lang === "tr" ? "Demo modda test SMS'i \"gönderildi\" olarak işaretlendi." : "Test SMS marked \"sent\" in demo mode."}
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12.5px] font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}
