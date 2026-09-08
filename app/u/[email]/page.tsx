"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { MailX, CheckCircle2, Loader2 } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";

/**
 * Real, public unsubscribe endpoint — this is what an email's footer link
 * points to. Requires a click to confirm (not an auto-action on load) so
 * link-scanning email clients/proxies can't trigger it by prefetching the
 * URL. Idempotent: visiting it twice, or for an address already opted
 * out, is never an error.
 */
export default function UnsubscribePage() {
  const params = useParams<{ email: string }>();
  const email = decodeURIComponent(params.email ?? "");
  const { lang } = useLang();
  const { hydrated, unsubscribeEmail } = useStore();
  const [done, setDone] = useState(false);
  const [working, setWorking] = useState(false);

  function confirm() {
    setWorking(true);
    unsubscribeEmail(email);
    setWorking(false);
    setDone(true);
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-pop">
        <div className="flex items-center justify-between">
          <Logo />
          <LanguageToggle />
        </div>

        {!hydrated ? (
          <div className="flex flex-col items-center gap-3 py-10 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : done ? (
          <div className="mt-6 flex flex-col items-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="h-6 w-6" />
            </span>
            <h1 className="mt-4 font-display text-lg font-bold tracking-tight">
              {lang === "tr" ? "Abonelikten çıkarıldın" : "You're unsubscribed"}
            </h1>
            <p className="mt-2 text-[13px] text-muted-foreground">
              {lang === "tr"
                ? `${email || "Bu adres"} artık pazarlama e-postası almayacak.`
                : `${email || "This address"} will no longer receive marketing email.`}
            </p>
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <MailX className="h-6 w-6" />
            </span>
            <h1 className="mt-4 font-display text-lg font-bold tracking-tight">
              {lang === "tr" ? "E-posta listesinden çık" : "Unsubscribe from email"}
            </h1>
            <p className="mt-2 break-all text-[13px] text-muted-foreground">
              {email || (lang === "tr" ? "Bilinmeyen adres" : "Unknown address")}
            </p>
            <p className="mt-1 text-[12px] text-muted-foreground">
              {lang === "tr"
                ? "Bu adresi pazarlama e-postası listemizden çıkarmak istediğine emin misin?"
                : "Are you sure you want to remove this address from our marketing email list?"}
            </p>
            <button
              onClick={confirm}
              disabled={working || !email}
              className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-destructive py-2.5 text-[13px] font-semibold text-destructive-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {working ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {lang === "tr" ? "Abonelikten çık" : "Unsubscribe"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
