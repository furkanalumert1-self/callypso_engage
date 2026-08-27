"use client";

import { Mail, MousePointerClick } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";

/* ── Inline-SVG fake-company wordmarks for the trusted-by row ───────────────── */
export function CompanyMark({ name }: { name: string }) {
  const glyphs: Record<string, React.ReactNode> = {
    Northwind: <path d="M3 17 L9 4 L12 11 L15 4 L21 17" />,
    Parable: <circle cx="12" cy="11" r="7" />,
    Formwork: <path d="M4 5 h16 v4 h-6 v9 h-4 v-9 h-6 z" />,
    Cedarworks: <path d="M12 3 L20 18 H4 Z M12 9 L16 17 H8 Z" />,
    Lumen: <path d="M6 4 v14 h10" />,
    Harvest: <path d="M12 4 c5 4 5 10 0 14 c-5 -4 -5 -10 0 -14 z" />,
    Brightline: <path d="M4 12 h16 M12 5 v14" />,
    Meridian: <path d="M4 18 L9 6 L12 14 L15 6 L20 18" />,
  };
  return (
    <span className="inline-flex items-center gap-2 text-muted-foreground/70">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {glyphs[name]}
      </svg>
      <span className="text-[15px] font-semibold tracking-tight">{name}</span>
    </span>
  );
}

/* ── Hero floating product-preview: a campaign card with open/click stats ──── */
export function ProductPreview() {
  const { lang } = useLang();

  return (
    <div className="w-full rounded-2xl border border-border bg-card p-4 shadow-pop sm:p-5">
      {/* campaign header */}
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-white shadow-pill" style={{ backgroundImage: "var(--grad-brand)" }}>
          <Mail className="h-4.5 w-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold leading-tight">June Newsletter</p>
          <p className="truncate text-[11px] text-muted-foreground">{lang === "tr" ? "Tüm aboneler · 47,210 gönderildi" : "All subscribers · 47,210 sent"}</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[10px] font-semibold text-success">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          {lang === "tr" ? "Gönderildi" : "Sent"}
        </span>
      </div>

      {/* email subject preview */}
      <div className="mt-4 rounded-xl border border-border bg-muted/40 p-3">
        <p className="text-[11px] font-medium text-muted-foreground">{lang === "tr" ? "Konu" : "Subject"}</p>
        <p className="mt-0.5 text-[13px] font-semibold">☀️ Your summer edit is here — 6 picks inside</p>
        {/* a tiny stacked email-block mock */}
        <div className="mt-3 space-y-1.5">
          <div className="h-2 w-2/3 rounded-full bg-primary/25" />
          <div className="h-12 rounded-lg bg-gradient-to-br from-primary/15 to-primary/5" />
          <div className="h-1.5 w-full rounded-full bg-border" />
          <div className="h-1.5 w-4/5 rounded-full bg-border" />
          <div className="mt-1 h-5 w-24 rounded-md bg-primary/80" />
        </div>
      </div>

      {/* open / click stats */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {[
          { l: lang === "tr" ? "Açılma" : "Opens", v: "46.2%", c: "var(--color-chip-open)" },
          { l: lang === "tr" ? "Tıklama" : "Clicks", v: "8.4%", c: "var(--color-chip-click)" },
          { l: lang === "tr" ? "Gelir" : "Revenue", v: "$14.8K", c: "var(--color-chip-revenue)" },
        ].map((s) => (
          <div key={s.l} className="rounded-xl border border-border bg-muted/30 p-3">
            <span className="mb-1 block h-1.5 w-1.5 rounded-full" style={{ background: s.c }} />
            <p className="tnum text-base font-bold leading-none">{s.v}</p>
            <p className="mt-1 text-[10px] text-muted-foreground">{s.l}</p>
          </div>
        ))}
      </div>

      {/* a small "live clicks" ticker */}
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-[11.5px]">
        <MousePointerClick className="h-3.5 w-3.5 text-primary" />
        <span className="text-muted-foreground">{lang === "tr" ? "3,926 kişi tıkladı" : "3,926 people clicked"}</span>
        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-success pulse-dot" />
      </div>
    </div>
  );
}
