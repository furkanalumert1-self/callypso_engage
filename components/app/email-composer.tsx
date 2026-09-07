"use client";

import { useEffect, useMemo, useState } from "react";
import { X, Mail, Send, CalendarClock, FlaskConical, Save } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { useStore, genId, audienceOptions } from "@/lib/store";
import type { EmailBlock, Campaign } from "@/lib/demo/data";

export function EmailBlockPreview({ block }: { block: EmailBlock }) {
  switch (block.kind) {
    case "logo":
      return (
        <span className="grid h-7 w-7 place-items-center rounded-md text-white" style={{ backgroundImage: "var(--grad-brand)" }}>
          <Mail className="h-3.5 w-3.5" />
        </span>
      );
    case "hero":
      return (
        <div className="rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 px-3 py-4 text-center">
          <p className="text-[13px] font-bold">{block.text}</p>
        </div>
      );
    case "text":
      return <p className="text-[11px] leading-relaxed text-muted-foreground">{block.text}</p>;
    case "button":
      return (
        <div className="flex justify-center pt-0.5">
          <span className="rounded-md bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground">{block.text}</span>
        </div>
      );
    case "products":
      return (
        <div className="grid grid-cols-3 gap-1.5 pt-0.5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-1">
              <div className="aspect-square rounded-md bg-muted" />
              <div className="h-1 w-full rounded-full bg-border" />
            </div>
          ))}
        </div>
      );
    case "footer":
      return (
        <div className="space-y-1 border-t border-border pt-2">
          <div className="mx-auto h-1 w-1/2 rounded-full bg-border" />
          <div className="mx-auto h-1 w-1/3 rounded-full bg-border" />
        </div>
      );
    default:
      return null;
  }
}

export function EmailComposer({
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
  const { lists, segments, emailTemplates, addCampaign, updateCampaign, pushNotification } = useStore();
  const audiences = useMemo(() => audienceOptions(lists, segments, lang), [lists, segments, lang]);

  const [name, setName] = useState(editCampaign?.name ?? "");
  const [sender, setSender] = useState(editCampaign?.senderId ?? "UrbanCase <merhaba@urbancase.com>");
  const [subject, setSubject] = useState(editCampaign?.subject ?? "");
  const [previewText, setPreviewText] = useState(editCampaign?.message ?? "");
  const [audienceId, setAudienceId] = useState(audiences[0]?.id ?? "");
  const [templateId, setTemplateId] = useState(initialTemplateId ?? emailTemplates[0]?.id ?? "");
  const [testEmail, setTestEmail] = useState("");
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
    const id = initialTemplateId ?? emailTemplates[0]?.id ?? "";
    const picked = emailTemplates.find((t) => t.id === id);
    setName(editCampaign?.name ?? "");
    setSender(editCampaign?.senderId ?? "UrbanCase <merhaba@urbancase.com>");
    setSubject(editCampaign?.subject ?? (!editCampaign && initialTemplateId ? (picked?.subject ?? "") : ""));
    setPreviewText(editCampaign?.message ?? (!editCampaign && initialTemplateId ? (picked?.previewText ?? "") : ""));
    setTemplateId(id);
    setTestEmail("");
    setTestSent(false);
    setScheduleDate("");
    setScheduleTime("");
    setError(null);
    setSavedMsg(null);
  }, [open, editCampaign, initialTemplateId, emailTemplates]);

  if (!open) return null;

  const template = emailTemplates.find((t) => t.id === templateId) ?? emailTemplates[0];
  const audience = audiences.find((a) => a.id === audienceId);

  function applyTemplate(id: string) {
    setTemplateId(id);
    const t = emailTemplates.find((x) => x.id === id);
    if (t && !subject) setSubject(t.subject);
    if (t && !previewText) setPreviewText(t.previewText);
  }

  function validateForSend(): string | null {
    if (!name.trim()) return lang === "tr" ? "Kampanya adı gerekli." : "Campaign name is required.";
    if (!subject.trim()) return lang === "tr" ? "Konu gerekli." : "Subject is required.";
    if (!audience) return lang === "tr" ? "Kitle/segment seç." : "Choose an audience/segment.";
    return null;
  }

  function buildCampaign(status: Campaign["status"], date: string): Campaign {
    return {
      id: editCampaign?.id ?? genId("e"),
      name: name.trim() || (lang === "tr" ? "Adsız kampanya" : "Untitled campaign"),
      channel: "email",
      subject: subject.trim(),
      message: previewText.trim(),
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
      links: [],
      preview: template.blocks,
    };
  }

  function saveDraft() {
    if (!name.trim()) {
      setError(lang === "tr" ? "Kampanya adı gerekli." : "Campaign name is required.");
      return;
    }
    setError(null);
    const c = buildCampaign("draft", editCampaign?.date ?? new Date().toISOString());
    if (editCampaign) updateCampaign(c.id, c);
    else addCampaign(c);
    setSavedMsg(lang === "tr" ? "Taslak kaydedildi." : "Draft saved.");
  }

  function sendTest() {
    if (!testEmail) return;
    setTestSent(true);
  }

  function schedule() {
    const baseError = validateForSend();
    if (baseError) return setError(baseError);
    if (!scheduleDate || !scheduleTime) {
      setError(lang === "tr" ? "Zamanlama için tarih ve saat seç." : "Pick both a date and a time to schedule.");
      return;
    }
    const when = new Date(`${scheduleDate}T${scheduleTime}`);
    if (Number.isNaN(when.getTime()) || when.getTime() <= Date.now()) {
      setError(lang === "tr" ? "Zamanlama gelecekte bir tarih olmalı." : "Scheduled time must be in the future.");
      return;
    }
    setError(null);
    const c = buildCampaign("scheduled", when.toISOString());
    if (editCampaign) updateCampaign(c.id, c);
    else addCampaign(c);
    pushNotification(lang === "tr" ? `"${c.name}" zamanlandı.` : `"${c.name}" scheduled.`);
    onClose();
  }

  function sendNow() {
    const baseError = validateForSend();
    if (baseError) return setError(baseError);
    setError(null);
    const c = buildCampaign("sending", new Date().toISOString());
    if (editCampaign) updateCampaign(c.id, c);
    else addCampaign(c);
    pushNotification(lang === "tr" ? `"${c.name}" gönderime alındı.` : `"${c.name}" is sending.`);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div
        className="grid max-h-[90vh] w-full max-w-3xl grid-cols-1 gap-5 overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-pop lg:grid-cols-[1.3fr_1fr]"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                <Mail className="h-4.5 w-4.5" />
              </span>
              <h2 className="font-display text-[16px] font-bold tracking-tight">
                {editCampaign ? (lang === "tr" ? "Email kampanyasını düzenle" : "Edit email campaign") : (lang === "tr" ? "Yeni email kampanyası" : "New email campaign")}
              </h2>
            </div>
            <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 space-y-3.5">
            <Field label={lang === "tr" ? "Kampanya adı" : "Campaign name"}>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={lang === "tr" ? "ör. Haziran bülteni" : "e.g. June newsletter"} className={inputCls} />
            </Field>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label={lang === "tr" ? "Gönderen" : "Sender"}>
                <input value={sender} onChange={(e) => setSender(e.target.value)} className={inputCls} />
              </Field>
              <Field label={lang === "tr" ? "Kitle / Segment" : "Audience / Segment"}>
                <select value={audienceId} onChange={(e) => setAudienceId(e.target.value)} className={inputCls}>
                  {audiences.map((a) => (
                    <option key={a.id} value={a.id}>{a.label} · {a.count.toLocaleString("en-US")}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label={lang === "tr" ? "Konu" : "Subject"}>
              <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder={lang === "tr" ? "E-posta konusu" : "Email subject"} className={inputCls} />
            </Field>
            <Field label={lang === "tr" ? "Önizleme metni" : "Preview text"}>
              <input value={previewText} onChange={(e) => setPreviewText(e.target.value)} placeholder={lang === "tr" ? "Gelen kutusunda konunun altında görünür" : "Shown under the subject in the inbox"} className={inputCls} />
            </Field>
            <Field label={lang === "tr" ? "Şablon" : "Template"}>
              <select value={templateId} onChange={(e) => applyTemplate(e.target.value)} className={inputCls}>
                {emailTemplates.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </Field>

            <Field label={lang === "tr" ? "Test e-postası gönder" : "Send a test email"}>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input value={testEmail} onChange={(e) => { setTestEmail(e.target.value); setTestSent(false); }} placeholder="you@company.com" className={inputCls + " min-w-0 flex-1"} />
                <button type="button" disabled={!testEmail} onClick={sendTest} className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50">
                  <FlaskConical className="h-3.5 w-3.5" />
                  {lang === "tr" ? "Test gönder" : "Send test"}
                </button>
              </div>
              {testSent && <p className="mt-1.5 text-[11.5px] text-success">{lang === "tr" ? "Demo modda test e-postası \"gönderildi\" olarak işaretlendi." : "Test email marked \"sent\" in demo mode."}</p>}
            </Field>

            <Field label={lang === "tr" ? "Zamanla (opsiyonel)" : "Schedule (optional)"}>
              <div className="flex gap-2">
                <input type="date" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className={inputCls} />
                <input type="time" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)} className={inputCls} />
              </div>
            </Field>

            {error && <p className="text-[12.5px] font-medium text-destructive">{error}</p>}
            {savedMsg && !error && <p className="text-[12.5px] font-medium text-success">{savedMsg}</p>}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <button type="button" onClick={saveDraft} className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted">
              <Save className="h-4 w-4" />
              {lang === "tr" ? "Taslak kaydet" : "Save draft"}
            </button>
            <button type="button" onClick={schedule} className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted">
              <CalendarClock className="h-4 w-4" />
              {lang === "tr" ? "Zamanla" : "Schedule"}
            </button>
            <button type="button" onClick={sendNow} className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90">
              <Send className="h-4 w-4" />
              {lang === "tr" ? "Şimdi gönder" : "Send now"}
            </button>
          </div>
        </div>

        {/* Live preview */}
        <div>
          <p className="label-mono mb-2 text-muted-foreground">{lang === "tr" ? "Önizleme" : "Preview"}</p>
          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <p className="truncate text-[12.5px] font-semibold">{subject || (lang === "tr" ? "(konu yok)" : "(no subject)")}</p>
            <p className="truncate text-[11px] text-muted-foreground">{previewText || (lang === "tr" ? "(önizleme metni yok)" : "(no preview text)")}</p>
            <div className="mx-auto mt-3 max-w-[260px] space-y-2.5 rounded-lg border border-border bg-card p-4 shadow-soft">
              {template.blocks.map((b, i) => (
                <EmailBlockPreview key={i} block={b} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const inputCls = "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12.5px] font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}
