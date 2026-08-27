"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Check, RotateCcw } from "lucide-react";
import { Icon } from "@/components/ui/icon";
import { useLang } from "@/components/i18n/language-provider";
import { cn } from "@/lib/utils";
import { demoSegments, demoBlocks } from "@/lib/demo/data";

/**
 * Interactive landing demo: build a mini email (toggle blocks), pick a segment,
 * hit "send" → the open/click counters animate up. Pure useState, no deps.
 */
export function FlowDemo() {
  const { t, lang } = useLang();
  const [blocks, setBlocks] = useState<Record<string, boolean>>({ headline: true, image: true, button: true });
  const [segment, setSegment] = useState(demoSegments[1]);
  const [phase, setPhase] = useState<"build" | "sending" | "done">("build");
  const [opens, setOpens] = useState(0);
  const [clicks, setClicks] = useState(0);
  const raf = useRef<number | null>(null);

  const enabled = Object.values(blocks).filter(Boolean).length;
  const targetOpens = Math.round(segment.size * 0.426);
  const targetClicks = Math.round(segment.size * 0.069);

  function send() {
    if (enabled === 0) return;
    setPhase("sending");
    setOpens(0);
    setClicks(0);
    setTimeout(() => {
      setPhase("done");
      const start = performance.now();
      const dur = 1400;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        setOpens(Math.round(targetOpens * ease));
        setClicks(Math.round(targetClicks * ease));
        if (p < 1) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    }, 850);
  }

  function reset() {
    if (raf.current) cancelAnimationFrame(raf.current);
    setPhase("build");
    setOpens(0);
    setClicks(0);
  }

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-pop sm:p-6">
      {/* email canvas mock */}
      <div className="rounded-xl border border-border bg-muted/30 p-4">
        <div className="mx-auto max-w-[260px] space-y-2.5 rounded-lg border border-border bg-card p-4 shadow-soft">
          <span className="grid h-7 w-7 place-items-center rounded-md text-white" style={{ backgroundImage: "var(--grad-brand)" }}>
            <Send className="h-3.5 w-3.5" />
          </span>
          {blocks.headline && (
            <div className="space-y-1 pt-1">
              <div className="h-2.5 w-3/4 rounded-full bg-foreground/80" />
              <div className="h-1.5 w-1/2 rounded-full bg-muted-foreground/40" />
            </div>
          )}
          {blocks.image && <div className="h-16 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5" />}
          {blocks.headline && (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-full bg-border" />
              <div className="h-1.5 w-5/6 rounded-full bg-border" />
            </div>
          )}
          {blocks.button && <div className="mt-1 h-6 w-24 rounded-md bg-primary" />}
          {enabled === 0 && (
            <p className="py-3 text-center text-[11px] text-muted-foreground">
              {lang === "tr" ? "Bir blok ekle →" : "Add a block →"}
            </p>
          )}
        </div>
      </div>

      {/* block toggles */}
      <div className="mt-4">
        <p className="label-mono mb-2 text-muted-foreground">{lang === "tr" ? "Bloklar" : "Blocks"}</p>
        <div className="flex flex-wrap gap-2">
          {demoBlocks.map((b) => {
            const on = blocks[b.id];
            return (
              <button
                key={b.id}
                onClick={() => { setBlocks((s) => ({ ...s, [b.id]: !s[b.id] })); if (phase === "done") reset(); }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors",
                  on ? "border-primary/40 bg-primary/[0.06] text-primary" : "border-border bg-card text-muted-foreground hover:bg-muted",
                )}
              >
                <Icon name={b.icon} className="h-3.5 w-3.5" />
                {t(b.label)}
                {on && <Check className="h-3 w-3" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
      </div>

      {/* segment picker */}
      <div className="mt-4">
        <p className="label-mono mb-2 text-muted-foreground">{lang === "tr" ? "Segment" : "Segment"}</p>
        <div className="flex flex-wrap gap-2">
          {demoSegments.map((s) => (
            <button
              key={s.id}
              onClick={() => { setSegment(s); if (phase === "done") reset(); }}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[12px] font-medium transition-colors",
                segment.id === s.id ? "border-primary/40 bg-primary/[0.06] text-foreground" : "border-border bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              {t(s.label)}
              <span className="tnum text-[11px] text-muted-foreground">{s.size.toLocaleString("en-US")}</span>
            </button>
          ))}
        </div>
      </div>

      {/* send / results */}
      {phase !== "done" ? (
        <button
          onClick={send}
          disabled={enabled === 0 || phase === "sending"}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {phase === "sending" ? (
            <>
              <span className="h-2 w-2 rounded-full bg-white pulse-dot" />
              {lang === "tr" ? "Gönderiliyor…" : "Sending…"}
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              {lang === "tr" ? `${segment.size.toLocaleString("en-US")} kişiye gönder` : `Send to ${segment.size.toLocaleString("en-US")}`}
            </>
          )}
        </button>
      ) : (
        <div className="mt-5 space-y-3 animate-float-up">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">{lang === "tr" ? "Açıldı" : "Opened"}</p>
              <p className="tnum mt-1 text-xl font-bold leading-none text-foreground">{opens.toLocaleString("en-US")}</p>
              <p className="mt-1 text-[10px] font-semibold text-[color:var(--color-chip-open)]">42.6%</p>
            </div>
            <div className="rounded-xl border border-border bg-muted/30 p-3">
              <p className="text-[11px] text-muted-foreground">{lang === "tr" ? "Tıklandı" : "Clicked"}</p>
              <p className="tnum mt-1 text-xl font-bold leading-none text-foreground">{clicks.toLocaleString("en-US")}</p>
              <p className="mt-1 text-[10px] font-semibold text-[color:var(--color-chip-click)]">6.9%</p>
            </div>
          </div>
          <button
            onClick={reset}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-card py-2 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {lang === "tr" ? "Tekrar dene" : "Try again"}
          </button>
        </div>
      )}
    </div>
  );
}
