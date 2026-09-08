"use client";

import { useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";

/**
 * Public, unauthenticated form-submission page — this is the "shareable
 * link"/embed target for a published form. It reads the same client-side
 * store as the authenticated app so the demo loop (edit → publish → open
 * link → submit → see it in the audience/management screen) genuinely
 * works within one browser. A real deployment needs this backed by
 * Supabase so the link works for visitors who aren't the form's owner —
 * see the Supabase section of the setup notes.
 */
export default function PublicFormPage() {
  const params = useParams<{ id: string }>();
  const formId = params.id;
  const { lang } = useLang();
  const { forms, hydrated, incrementFormViews, submitFormResponse } = useStore();

  const form = forms.find((f) => f.id === formId);
  const viewCounted = useRef(false);
  const mountedAt = useRef(Date.now());

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [privacyAck, setPrivacyAck] = useState(false);
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [honeypot, setHoneypot] = useState(""); // hidden field — real visitors never fill this
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (form && form.status === "active" && !viewCounted.current) {
      viewCounted.current = true;
      incrementFormViews(form.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form?.id, form?.status]);

  if (!hydrated) {
    return (
      <Shell lang={lang}>
        <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <p className="text-sm">{lang === "tr" ? "Yükleniyor…" : "Loading…"}</p>
        </div>
      </Shell>
    );
  }

  if (!form || form.status !== "active") {
    return (
      <Shell lang={lang}>
        <div className="py-16 text-center">
          <h1 className="font-display text-xl font-bold tracking-tight">
            {lang === "tr" ? "Form bulunamadı" : "Form not found"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {lang === "tr"
              ? "Bu bağlantı geçerli değil ya da form artık yayında değil."
              : "This link isn't valid, or the form is no longer published."}
          </p>
        </div>
      </Shell>
    );
  }

  const activeForm = form;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || done) return;

    // Basic bot mitigation: a hidden field real visitors never fill, and a
    // minimum dwell time — most automated form-fill happens near-instantly.
    if (honeypot.trim()) return;
    if (Date.now() - mountedAt.current < 1200) {
      setError(lang === "tr" ? "Lütfen tekrar dene." : "Please try again.");
      return;
    }
    if (activeForm.requiresPrivacyAck && !privacyAck) {
      setError(lang === "tr" ? "Devam etmek için aydınlatma metnini onaylamalısın." : "You must accept the privacy notice to continue.");
      return;
    }

    setSubmitting(true);
    setError(null);
    const result = submitFormResponse({
      formId: activeForm.id,
      email,
      phone,
      message,
      marketingConsent,
    });
    setSubmitting(false);

    if (!result.ok) {
      setError(errorMessage(result.error, lang));
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <Shell lang={lang}>
        <div className="flex flex-col items-center py-16 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-success/10 text-success">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <p className="mt-4 max-w-sm text-[15px] font-medium">{form.successMessage}</p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell lang={lang}>
      <h1 className="font-display text-2xl font-bold tracking-tight">{form.title}</h1>
      <p className="mt-2 text-[13.5px] text-muted-foreground">{form.description}</p>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {/* Honeypot — hidden from real users via CSS, left unlabeled for screen readers to skip naturally. */}
        <input
          type="text"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
          aria-hidden
        />

        {form.collectEmail && (
          <Field label={lang === "tr" ? "E-posta" : "Email"}>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className={inputCls} />
          </Field>
        )}
        {form.collectPhone && (
          <Field label={lang === "tr" ? "Telefon" : "Phone"}>
            <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+90 5xx xxx xx xx" className={inputCls} />
          </Field>
        )}
        {form.collectMessage && (
          <Field label={lang === "tr" ? "Mesajınız" : "Your message"}>
            <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={`${inputCls} resize-none py-2`} />
          </Field>
        )}

        {form.requiresPrivacyAck && (
          <label className="flex items-start gap-2 text-[12px] text-muted-foreground">
            <input type="checkbox" required className="mt-0.5" checked={privacyAck} onChange={(e) => setPrivacyAck(e.target.checked)} />
            <span>
              {lang === "tr" ? "Kişisel verilerimin işlenmesine ilişkin Aydınlatma Metni'ni okudum ve kabul ediyorum." : "I've read and accept the Privacy Notice covering how my personal data is processed."}
              <span className="ml-1 text-destructive">*</span>
            </span>
          </label>
        )}
        {form.showMarketingConsent && (
          <label className="flex items-start gap-2 text-[12px] text-muted-foreground">
            <input type="checkbox" className="mt-0.5" checked={marketingConsent} onChange={(e) => setMarketingConsent(e.target.checked)} />
            <span>{lang === "tr" ? "Kampanya ve indirimlerle ilgili e-posta/SMS almak istiyorum (opsiyonel)." : "I'd like to receive email/SMS about offers and campaigns (optional)."}</span>
          </label>
        )}

        {error && <p className="text-[12.5px] font-medium text-destructive">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-[13.5px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {form.ctaText}
        </button>

        <p className="flex items-center justify-center gap-1 text-[10.5px] text-muted-foreground/70">
          <ShieldCheck className="h-3 w-3" />
          {lang === "tr" ? "Bilgilerin güvenle işlenir." : "Your information is handled securely."}
        </p>
      </form>
    </Shell>
  );
}

function errorMessage(code: string, lang: "tr" | "en"): string {
  const map: Record<string, { tr: string; en: string }> = {
    not_found: { tr: "Form bulunamadı.", en: "Form not found." },
    not_published: { tr: "Bu form şu anda yayında değil.", en: "This form isn't published right now." },
    invalid_email: { tr: "Geçerli bir e-posta adresi gir.", en: "Enter a valid email address." },
    invalid_phone: { tr: "Geçerli bir telefon numarası gir.", en: "Enter a valid phone number." },
    missing_message: { tr: "Mesaj alanı boş bırakılamaz.", en: "The message field can't be empty." },
    duplicate: { tr: "Bu bilgilerle zaten bir kayıt gönderildi.", en: "A submission with these details already exists." },
  };
  return map[code]?.[lang] ?? (lang === "tr" ? "Bir şeyler ters gitti. Tekrar dene." : "Something went wrong. Try again.");
}

function Shell({ lang, children }: { lang: "tr" | "en"; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-pop">
        <div className="flex items-center justify-between">
          <Logo />
          <LanguageToggle />
        </div>
        <div className="mt-6">{children}</div>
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
