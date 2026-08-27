"use client";

import { useMemo, useState } from "react";
import { X, MessageCircle, Send, CalendarClock, FlaskConical, ShieldCheck } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { lists, segments, subscribers } from "@/lib/demo/data";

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

/** Share of sample customers with SMS consent — applied to any audience size
 * to estimate the İYS/consent-eligible recipient count. Swap for a real
 * per-segment consent query once the provider is wired. */
const SMS_CONSENT_RATE = subscribers.filter((s) => s.smsConsent).length / subscribers.length;

export function SmsComposer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useLang();
  const audiences = useMemo(
    () => [
      ...lists.map((l) => ({ id: l.id, label: l.name[lang], count: l.count })),
      ...segments.map((s) => ({ id: s.id, label: s.name[lang], count: s.count })),
    ],
    [lang],
  );

  const [name, setName] = useState("");
  const [audienceId, setAudienceId] = useState(audiences[0]?.id ?? "");
  const [sender, setSender] = useState("NORTHWIND");
  const [message, setMessage] = useState("");
  const [testPhone, setTestPhone] = useState("");
  const [testSent, setTestSent] = useState(false);

  if (!open) return null;

  const audience = audiences.find((a) => a.id === audienceId) ?? audiences[0];
  const recipientCount = audience?.count ?? 0;
  const eligibleCount = Math.round(recipientCount * SMS_CONSENT_RATE);
  const charCount = message.length;
  const segCount = estimateSegments(message);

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
              {lang === "tr" ? "Yeni SMS kampanyası" : "New SMS campaign"}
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
                  {a.label} · {a.count.toLocaleString("en-US")}
                </option>
              ))}
            </select>
          </Field>

          <Field label={lang === "tr" ? "Gönderen" : "Sender"}>
            <input
              value={sender}
              onChange={(e) => setSender(e.target.value.toUpperCase().slice(0, 11))}
              placeholder="NORTHWIND"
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

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">{lang === "tr" ? "Alıcı sayısı" : "Recipient count"}</p>
              <p className="tnum mt-1 text-lg font-bold leading-none">{recipientCount.toLocaleString("en-US")}</p>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                <ShieldCheck className="h-3 w-3" />
                {lang === "tr" ? "SMS onaylı (İYS)" : "SMS consent (İYS)"}
              </p>
              <p className="tnum mt-1 text-lg font-bold leading-none">{eligibleCount.toLocaleString("en-US")}</p>
            </div>
          </div>

          <Field label={lang === "tr" ? "Test SMS gönder" : "Send a test SMS"}>
            <div className="flex gap-2">
              <input
                value={testPhone}
                onChange={(e) => { setTestPhone(e.target.value); setTestSent(false); }}
                placeholder="+90 5xx xxx xx xx"
                className="h-10 flex-1 rounded-lg border border-input bg-card px-3 text-sm placeholder:text-muted-foreground/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="button"
                disabled={!testPhone || !message}
                onClick={() => setTestSent(true)}
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted disabled:opacity-50"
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
