"use client";

/**
 * Client-side persistent store — the single place that owns mutable app
 * state (campaigns, subscribers, lists, segments, automations, notification
 * events). Seeded once from lib/demo/data.ts, then persisted to
 * localStorage so create/edit actions survive a refresh.
 *
 * This is NOT a real backend: there is no server, no multi-user sync, and
 * nothing here reaches a database. Real persistence across devices/users
 * requires wiring Supabase (see app.config.ts integrations). Treat this as
 * the sandbox layer that makes the UI's create/edit/save flows actually do
 * something durable within one browser.
 */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  campaigns as seedCampaigns,
  subscribers as seedSubscribers,
  lists as seedLists,
  segments as seedSegments,
  automations as seedAutomations,
  forms as seedForms,
  emailTemplates as seedEmailTemplates,
  smsTemplates as seedSmsTemplates,
  type Campaign,
  type Subscriber,
  type AudienceList,
  type Segment,
  type Automation,
  type EngageForm,
  type EmailTemplate,
  type SmsTemplate,
} from "@/lib/demo/data";

export interface NotificationItem {
  id: string;
  text: string;
  at: string;
  read: boolean;
}

interface StoreShape {
  campaigns: Campaign[];
  subscribers: Subscriber[];
  lists: AudienceList[];
  segments: Segment[];
  automations: Automation[];
  forms: EngageForm[];
  emailTemplates: EmailTemplate[];
  smsTemplates: SmsTemplate[];
  notifications: NotificationItem[];
}

const STORAGE_KEY = "callypso_store_v1";

function seed(): StoreShape {
  return {
    campaigns: seedCampaigns.map((c) => ({ ...c })),
    subscribers: seedSubscribers.map((s) => ({ ...s })),
    lists: seedLists.map((l) => ({ ...l })),
    segments: seedSegments.map((s) => ({ ...s })),
    automations: seedAutomations.map((a) => ({ ...a, steps: a.steps.map((s) => ({ ...s })) })),
    forms: seedForms.map((f) => ({ ...f })),
    emailTemplates: seedEmailTemplates.map((t) => ({ ...t, blocks: t.blocks.map((b) => ({ ...b })) })),
    smsTemplates: seedSmsTemplates.map((t) => ({ ...t })),
    notifications: [],
  };
}

export function genId(prefix: string): string {
  const rand = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rand}`;
}

interface StoreApi extends StoreShape {
  addCampaign: (c: Campaign) => void;
  updateCampaign: (id: string, patch: Partial<Campaign>) => void;
  addSubscriber: (s: Omit<Subscriber, "id">) => { ok: true; id: string } | { ok: false; error: string };
  addSegment: (s: Omit<Segment, "id">) => { ok: true; id: string } | { ok: false; error: string };
  addAutomation: (a: Automation) => void;
  updateAutomation: (id: string, patch: Partial<Automation>) => void;
  addForm: (f: Omit<EngageForm, "id" | "views" | "submissions" | "updatedAt">) => string;
  updateForm: (id: string, patch: Partial<EngageForm>) => void;
  deleteForm: (id: string) => void;
  duplicateForm: (id: string) => void;
  addEmailTemplate: (t: Omit<EmailTemplate, "id" | "updatedAt">) => string;
  updateEmailTemplate: (id: string, patch: Partial<EmailTemplate>) => void;
  deleteEmailTemplate: (id: string) => void;
  duplicateEmailTemplate: (id: string) => void;
  addSmsTemplate: (t: Omit<SmsTemplate, "id" | "updatedAt">) => string;
  updateSmsTemplate: (id: string, patch: Partial<SmsTemplate>) => void;
  deleteSmsTemplate: (id: string) => void;
  duplicateSmsTemplate: (id: string) => void;
  pushNotification: (text: string) => void;
  markNotificationsRead: () => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreShape>(() => seed());
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage once, client-side only — avoids SSR/CSR
  // markup mismatches since the server always renders the fresh seed.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {
      // corrupt/blocked storage — fall back to the seed silently
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full/blocked — state still works in-memory for this session
    }
  }, [state, hydrated]);

  const api = useMemo<StoreApi>(
    () => ({
      ...state,

      addCampaign(c) {
        setState((s) => ({ ...s, campaigns: [c, ...s.campaigns] }));
      },

      updateCampaign(id, patch) {
        setState((s) => ({ ...s, campaigns: s.campaigns.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
      },

      addSubscriber(input) {
        const email = input.email.trim().toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return { ok: false, error: "invalid_email" };
        }
        if (state.subscribers.some((s) => s.email.toLowerCase() === email)) {
          return { ok: false, error: "duplicate_email" };
        }
        const id = genId("u");
        const sub: Subscriber = { ...input, id, email: input.email.trim() };
        setState((s) => ({ ...s, subscribers: [sub, ...s.subscribers] }));
        return { ok: true, id };
      },

      addSegment(input) {
        const name = input.name.tr.trim();
        if (!name) return { ok: false, error: "invalid_name" };
        const exists = [...state.segments, ...state.lists].some(
          (x) => x.name.tr.trim().toLowerCase() === name.toLowerCase(),
        );
        if (exists) return { ok: false, error: "duplicate_name" };
        const id = genId("seg");
        setState((s) => ({ ...s, segments: [...s.segments, { ...input, id }] }));
        return { ok: true, id };
      },

      addAutomation(a) {
        setState((s) => ({ ...s, automations: [a, ...s.automations] }));
      },

      updateAutomation(id, patch) {
        setState((s) => ({ ...s, automations: s.automations.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));
      },

      addForm(input) {
        const id = genId("f");
        const form: EngageForm = { ...input, id, views: 0, submissions: 0, updatedAt: new Date().toISOString().slice(0, 10) };
        setState((s) => ({ ...s, forms: [form, ...s.forms] }));
        return id;
      },

      updateForm(id, patch) {
        setState((s) => ({
          ...s,
          forms: s.forms.map((f) => (f.id === id ? { ...f, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : f)),
        }));
      },

      deleteForm(id) {
        setState((s) => ({ ...s, forms: s.forms.filter((f) => f.id !== id) }));
      },

      duplicateForm(id) {
        setState((s) => {
          const src = s.forms.find((f) => f.id === id);
          if (!src) return s;
          const copy: EngageForm = { ...src, id: genId("f"), name: `${src.name} - Kopya`, views: 0, submissions: 0, updatedAt: new Date().toISOString().slice(0, 10) };
          return { ...s, forms: [copy, ...s.forms] };
        });
      },

      addEmailTemplate(input) {
        const id = genId("et");
        const tpl: EmailTemplate = { ...input, id, updatedAt: new Date().toISOString().slice(0, 10) };
        setState((s) => ({ ...s, emailTemplates: [tpl, ...s.emailTemplates] }));
        return id;
      },

      updateEmailTemplate(id, patch) {
        setState((s) => ({
          ...s,
          emailTemplates: s.emailTemplates.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : t)),
        }));
      },

      deleteEmailTemplate(id) {
        setState((s) => ({ ...s, emailTemplates: s.emailTemplates.filter((t) => t.id !== id) }));
      },

      duplicateEmailTemplate(id) {
        setState((s) => {
          const src = s.emailTemplates.find((t) => t.id === id);
          if (!src) return s;
          const copy: EmailTemplate = { ...src, id: genId("et"), name: `${src.name} - Kopya`, updatedAt: new Date().toISOString().slice(0, 10) };
          return { ...s, emailTemplates: [copy, ...s.emailTemplates] };
        });
      },

      addSmsTemplate(input) {
        const id = genId("st");
        const tpl: SmsTemplate = { ...input, id, updatedAt: new Date().toISOString().slice(0, 10) };
        setState((s) => ({ ...s, smsTemplates: [tpl, ...s.smsTemplates] }));
        return id;
      },

      updateSmsTemplate(id, patch) {
        setState((s) => ({
          ...s,
          smsTemplates: s.smsTemplates.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : t)),
        }));
      },

      deleteSmsTemplate(id) {
        setState((s) => ({ ...s, smsTemplates: s.smsTemplates.filter((t) => t.id !== id) }));
      },

      duplicateSmsTemplate(id) {
        setState((s) => {
          const src = s.smsTemplates.find((t) => t.id === id);
          if (!src) return s;
          const copy: SmsTemplate = { ...src, id: genId("st"), name: `${src.name} - Kopya`, updatedAt: new Date().toISOString().slice(0, 10) };
          return { ...s, smsTemplates: [copy, ...s.smsTemplates] };
        });
      },

      pushNotification(text) {
        const item: NotificationItem = { id: genId("n"), text, at: new Date().toISOString(), read: false };
        setState((s) => ({ ...s, notifications: [item, ...s.notifications].slice(0, 30) }));
      },

      markNotificationsRead() {
        setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
      },

      resetDemoData() {
        setState(seed());
      },
    }),
    [state],
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

/** Disambiguates same-named lists/segments in a merged audience picker
 * (e.g. two "VIP" entries — one a static list, one a user-created segment). */
export function audienceOptions(lists: AudienceList[], segments: Segment[], lang: "tr" | "en") {
  const seen = new Map<string, number>();
  const withType = [
    ...lists.map((l) => ({ id: l.id, label: l.name[lang], count: l.count, kind: "list" as const })),
    ...segments.map((s) => ({ id: s.id, label: s.name[lang], count: s.count, kind: "segment" as const })),
  ];
  for (const o of withType) seen.set(o.label, (seen.get(o.label) ?? 0) + 1);
  return withType.map((o) => ({
    ...o,
    label: (seen.get(o.label) ?? 0) > 1 ? `${o.label} (${o.kind === "list" ? (lang === "tr" ? "Liste" : "List") : (lang === "tr" ? "Segment" : "Segment")})` : o.label,
  }));
}
