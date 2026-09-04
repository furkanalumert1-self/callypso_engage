"use client";

import { X, Mail, MessageCircle, MessageSquare, ShieldCheck, ShieldOff, ShoppingBag, Clock } from "lucide-react";
import { cn, formatDate, formatUsd, initials } from "@/lib/utils";
import { EVENT_LABEL, eventsFor, type Subscriber } from "@/lib/demo/data";
import type { Lang } from "@/lib/i18n/config";

/** Customer 360 — the single profile view: identity, consent, LTV/AOV/orders
 * and the recent behavioral-event timeline (product_viewed, add_to_cart,
 * purchase_completed, email/sms engagement…). */
export function Customer360({
  customer,
  onClose,
  lang,
}: {
  customer: Subscriber;
  onClose: () => void;
  lang: Lang;
}) {
  const events = eventsFor(customer.id);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={onClose}>
      <aside
        className="h-full w-full max-w-md animate-float-up overflow-y-auto border-l border-border bg-card p-5 shadow-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Müşteri 360" : "Customer 360"}</h2>
          <button
            onClick={onClose}
            aria-label={lang === "tr" ? "Kapat" : "Close"}
            className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Identity */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-4">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold text-white" style={{ backgroundImage: "var(--grad-brand)" }}>
            {initials(customer.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold leading-tight">{customer.name}</p>
            <p className="truncate text-xs text-muted-foreground">{customer.email}</p>
            <p className="truncate text-xs text-muted-foreground">{customer.phone}</p>
          </div>
        </div>

        {/* Consent */}
        <div className="mt-4 grid grid-cols-3 gap-2.5">
          <ConsentPill icon={Mail} label={lang === "tr" ? "E-posta" : "Email"} ok={customer.emailConsent} />
          <ConsentPill icon={MessageCircle} label="SMS" ok={customer.smsConsent} />
          <ConsentPill icon={MessageSquare} label="WhatsApp" ok={customer.whatsappConsent} />
        </div>

        {/* LTV / AOV / orders / last purchase */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Metric label="LTV" value={formatUsd(customer.ltv)} />
          <Metric label="AOV" value={formatUsd(customer.aov)} />
          <Metric label={lang === "tr" ? "Sipariş" : "Orders"} value={String(customer.orders)} />
          <Metric label={lang === "tr" ? "Son satın alma" : "Last purchase"} value={customer.lastPurchase ? formatDate(customer.lastPurchase) : "—"} />
        </div>

        {/* SMS + WhatsApp engagement */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="flex items-center gap-1.5 font-medium"><MessageCircle className="h-3.5 w-3.5 text-[color:var(--color-chip-click)]" />{lang === "tr" ? "SMS etkileşimi" : "SMS engagement"}</span>
              <span className="tnum font-semibold">{customer.smsEngagement}%</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {lang === "tr" ? "Son SMS: " : "Last SMS: "}
              {customer.lastSms ? formatDate(customer.lastSms, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : (lang === "tr" ? "hiç gönderilmedi" : "never sent")}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="flex items-center gap-1.5 font-medium"><MessageSquare className="h-3.5 w-3.5 text-success" />{lang === "tr" ? "WhatsApp etkileşimi" : "WhatsApp engagement"}</span>
              <span className="tnum font-semibold">{customer.whatsappEngagement}%</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {lang === "tr" ? "Son WhatsApp: " : "Last WhatsApp: "}
              {customer.lastWhatsapp ? formatDate(customer.lastWhatsapp, { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : (lang === "tr" ? "hiç gönderilmedi" : "never sent")}
            </p>
          </div>
        </div>

        {/* Event timeline */}
        <div className="mt-5">
          <p className="label-mono mb-2.5 text-muted-foreground">{lang === "tr" ? "Son olaylar" : "Recent events"}</p>
          {events.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border py-4 text-center text-xs text-muted-foreground">
              {lang === "tr" ? "Henüz olay yok." : "No events yet."}
            </p>
          ) : (
            <div className="space-y-2.5">
              {events.map((e) => (
                <div key={e.id} className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/20 px-3 py-2">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    {e.kind === "purchase_completed" ? <ShoppingBag className="h-3 w-3" />
                      : e.kind.startsWith("whatsapp") ? <MessageSquare className="h-3 w-3" />
                      : e.kind.startsWith("sms") ? <MessageCircle className="h-3 w-3" />
                      : e.kind.startsWith("email") ? <Mail className="h-3 w-3" />
                      : <Clock className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0 flex-1 text-[12.5px]">
                    <p className="font-medium leading-tight">{EVENT_LABEL[e.kind][lang]}</p>
                    <p className="truncate text-[11.5px] text-muted-foreground">{e.detail}</p>
                  </div>
                  <span className="shrink-0 text-[10.5px] text-muted-foreground">{formatDate(e.at)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function ConsentPill({ icon: Icon, label, ok }: { icon: typeof Mail; label: string; ok: boolean }) {
  return (
    <div className={cn("flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center", ok ? "border-success/30 bg-success/[0.06]" : "border-border bg-muted/30")}>
      <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full", ok ? "bg-success/15 text-success" : "bg-muted text-muted-foreground")}>
        {ok ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldOff className="h-3.5 w-3.5" />}
      </span>
      <div className="min-w-0">
        <p className="flex items-center justify-center gap-1 truncate text-[11px] text-muted-foreground">
          <Icon className="h-3 w-3 shrink-0" />
          {label}
        </p>
        <p className="text-[12.5px] font-semibold">{ok ? "✓" : "—"}</p>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-muted/30 p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="tnum mt-1 text-base font-bold leading-none">{value}</p>
    </div>
  );
}
