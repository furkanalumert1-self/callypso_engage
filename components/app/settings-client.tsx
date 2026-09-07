"use client";

import { useState } from "react";
import { CheckCircle2, CircleDashed, XCircle, HelpCircle, Loader2, RefreshCw } from "lucide-react";
import appConfig from "@/app.config";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Icon } from "@/components/ui/icon";
import { useLang } from "@/components/i18n/language-provider";

type TestState = { status: "idle" | "loading" | "connected" | "invalid" | "missing" | "unverifiable" | "error"; message?: string };

export function SettingsClient({ connected }: { connected: Record<string, boolean> }) {
  const { t, ui, lang } = useLang();
  const [tests, setTests] = useState<Record<string, TestState>>({});
  const [saveNote, setSaveNote] = useState(false);

  async function runTest(key: string) {
    setTests((s) => ({ ...s, [key]: { status: "loading" } }));
    try {
      const res = await fetch("/api/integrations/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json();
      setTests((s) => ({ ...s, [key]: { status: data.status, message: data.message } }));
    } catch {
      setTests((s) => ({ ...s, [key]: { status: "error", message: lang === "tr" ? "İstek başarısız oldu." : "Request failed." } }));
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Brand */}
      <Card>
        <CardHeader>
          <CardTitle>{ui.brand}</CardTitle>
          <p className="text-sm text-muted-foreground">{ui.brandHint}</p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>{ui.productName}</Label>
            <Input defaultValue={appConfig.name} readOnly />
          </div>
          <div className="space-y-1.5">
            <Label>{ui.domain}</Label>
            <Input defaultValue={appConfig.domain} readOnly />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>{ui.tagline}</Label>
            <Input defaultValue={t(appConfig.tagline)} readOnly />
          </div>
        </CardContent>
      </Card>

      {/* Integrations */}
      <Card>
        <CardHeader>
          <CardTitle>{ui.integrations}</CardTitle>
          <p className="text-sm text-muted-foreground">{ui.integrationsHint}</p>
        </CardHeader>
        <CardContent className="space-y-3">
          {appConfig.integrations.map((it) => {
            const test = tests[it.key];
            const isPresent = connected[it.key];
            return (
              <div key={it.key} className="flex flex-col gap-3 rounded-lg border border-border p-4 sm:flex-row sm:items-center">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
                  <Icon name="plug" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{it.name}</p>
                    {it.required && <Badge tone="warning">{ui.required}</Badge>}
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{it.purpose}</p>
                  {test?.message && (
                    <p className="mt-1 text-xs text-muted-foreground">{test.message}</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <StatusBadge test={test} isPresent={isPresent} lang={lang} />
                  <Button variant="outline" size="sm" onClick={() => runTest(it.key)} disabled={test?.status === "loading"}>
                    {test?.status === "loading" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
                    {lang === "tr" ? "Bağlantıyı test et" : "Test connection"}
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <div className="space-y-2">
        <div className="flex justify-end">
          <Button onClick={() => setSaveNote(true)}>{ui.saveChanges}</Button>
        </div>
        {saveNote && (
          <p className="rounded-lg bg-muted px-3 py-2 text-right text-xs text-muted-foreground">
            {lang === "tr"
              ? "Marka alanları salt okunur — bunları değiştirmek için Claude Code'da \"/setup\" çalıştır. Entegrasyon anahtarları .env.local üzerinden yönetilir."
              : "Brand fields are read-only — run \"/setup\" in Claude Code to change them. Integration keys are managed via .env.local."}
          </p>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ test, isPresent, lang }: { test?: TestState; isPresent: boolean; lang: "tr" | "en" }) {
  const status = test?.status ?? (isPresent ? "idle" : "missing");

  if (status === "loading") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" /> {lang === "tr" ? "Test ediliyor…" : "Testing…"}
      </span>
    );
  }
  if (status === "connected") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-success">
        <CheckCircle2 className="h-4 w-4" /> {lang === "tr" ? "Bağlı" : "Connected"}
      </span>
    );
  }
  if (status === "invalid") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-destructive">
        <XCircle className="h-4 w-4" /> {lang === "tr" ? "Anahtar geçersiz" : "Invalid key"}
      </span>
    );
  }
  if (status === "unverifiable") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-warning-foreground">
        <HelpCircle className="h-4 w-4" /> {lang === "tr" ? "Doğrulanamıyor" : "Unverifiable"}
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-destructive">
        <XCircle className="h-4 w-4" /> {lang === "tr" ? "Hata" : "Error"}
      </span>
    );
  }
  if (status === "idle" && isPresent) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
        <HelpCircle className="h-4 w-4" /> {lang === "tr" ? "Anahtar var — test et" : "Key present — test it"}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
      <CircleDashed className="h-4 w-4" /> {lang === "tr" ? "Demo modu" : "Demo mode"}
    </span>
  );
}
