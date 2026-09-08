"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { Button } from "@/components/ui/button";

/**
 * Catches any uncaught render error under the (app) shell so a bad state
 * (e.g. a stale localStorage shape) shows a recoverable screen instead of
 * the browser's generic "This page couldn't load".
 */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { lang } = useLang();

  useEffect(() => {
    console.error(error);
  }, [error]);

  function resetAndRetry() {
    try {
      window.localStorage.removeItem("callypso_store_v1");
    } catch {
      // storage blocked — nothing to clear
    }
    reset();
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-24 text-center">
      <span className="grid h-12 w-12 place-items-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <h1 className="mt-4 font-display text-xl font-bold tracking-tight">
        {lang === "tr" ? "Bir şeyler ters gitti" : "Something went wrong"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {lang === "tr"
          ? "Bu sayfa beklenmedik bir hatayla karşılaştı. Tekrar dene; sorun devam ederse verileri sıfırlamak yardımcı olabilir."
          : "This page hit an unexpected error. Try again; if it persists, resetting local data may help."}
      </p>
      <div className="mt-6 flex gap-2">
        <Button onClick={() => reset()} className="gap-1.5">
          <RefreshCw className="h-4 w-4" />
          {lang === "tr" ? "Tekrar dene" : "Try again"}
        </Button>
        <Button variant="outline" onClick={resetAndRetry}>
          {lang === "tr" ? "Verileri sıfırla ve dene" : "Reset data and retry"}
        </Button>
      </div>
    </div>
  );
}
