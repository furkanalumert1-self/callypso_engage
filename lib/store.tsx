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
  whatsappTemplates as seedWhatsappTemplates,
  formSubmissions as seedFormSubmissions,
  type Campaign,
  type Subscriber,
  type AudienceList,
  type Segment,
  type Automation,
  type EngageForm,
  type EmailTemplate,
  type SmsTemplate,
  type WhatsappTemplate,
  type FormSubmission,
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
  whatsappTemplates: WhatsappTemplate[];
  formSubmissions: FormSubmission[];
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
    whatsappTemplates: seedWhatsappTemplates.map((t) => ({ ...t })),
    formSubmissions: seedFormSubmissions.map((s) => ({ ...s })),
    notifications: [],
  };
}

export function genId(prefix: string): string {
  const rand = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rand}`;
}

interface StoreApi extends StoreShape {
  /** False until the one-time localStorage hydration pass has run. Public,
   * unauthenticated pages (e.g. /f/[id]) should wait for this before
   * treating a missing record as "not found" rather than "not loaded yet". */
  hydrated: boolean;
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
  addWhatsappTemplate: (t: Omit<WhatsappTemplate, "id" | "updatedAt" | "status">) => string;
  updateWhatsappTemplate: (id: string, patch: Partial<WhatsappTemplate>) => void;
  deleteWhatsappTemplate: (id: string) => void;
  duplicateWhatsappTemplate: (id: string) => void;
  incrementFormViews: (formId: string) => void;
  submitFormResponse: (input: {
    formId: string;
    email: string;
    phone: string;
    message: string;
    marketingConsent: boolean;
  }) => { ok: true } | { ok: false; error: string };
  unsubscribeEmail: (email: string) => { ok: true };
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
  //
  // A saved blob can predate fields/slices this build expects (a returning
  // visitor's browser still has the localStorage shape from an earlier
  // deployment — e.g. no `forms`/`emailTemplates`/`smsTemplates` keys at
  // all). Merging over a fresh seed() — falling back to the seed's array
  // for any slice that's missing or not actually an array — keeps every
  // page's `.map`/`.find` calls safe instead of crashing on `undefined`.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const rawParsed: unknown = JSON.parse(raw);
        const parsed: Partial<StoreShape> = rawParsed && typeof rawParsed === "object" ? (rawParsed as Partial<StoreShape>) : {};
        const base = seed();
        const merged: StoreShape = {
          campaigns: Array.isArray(parsed.campaigns) ? parsed.campaigns : base.campaigns,
          subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : base.subscribers,
          lists: Array.isArray(parsed.lists) ? parsed.lists : base.lists,
          segments: Array.isArray(parsed.segments) ? parsed.segments : base.segments,
          automations: Array.isArray(parsed.automations) ? parsed.automations : base.automations,
          forms: Array.isArray(parsed.forms) ? parsed.forms : base.forms,
          emailTemplates: Array.isArray(parsed.emailTemplates) ? parsed.emailTemplates : base.emailTemplates,
          smsTemplates: Array.isArray(parsed.smsTemplates) ? parsed.smsTemplates : base.smsTemplates,
          whatsappTemplates: Array.isArray(parsed.whatsappTemplates) ? parsed.whatsappTemplates : base.whatsappTemplates,
          formSubmissions: Array.isArray(parsed.formSubmissions) ? parsed.formSubmissions : base.formSubmissions,
          notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
        };
        setState(merged);
      }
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
      hydrated,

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
        const id = genId("u");
        let outcome: { ok: true; id: string } | { ok: false; error: string } = { ok: true, id };
        setState((s) => {
          if (s.subscribers.some((sub) => sub.email.toLowerCase() === email)) {
            outcome = { ok: false, error: "duplicate_email" };
            return s;
          }
          const sub: Subscriber = { ...input, id, email: input.email.trim() };
          return { ...s, subscribers: [sub, ...s.subscribers] };
        });
        return outcome;
      },

      addSegment(input) {
        const name = input.name.tr.trim();
        if (!name) return { ok: false, error: "invalid_name" };
        const id = genId("seg");
        let outcome: { ok: true; id: string } | { ok: false; error: string } = { ok: true, id };
        setState((s) => {
          const exists = [...s.segments, ...s.lists].some((x) => x.name.tr.trim().toLowerCase() === name.toLowerCase());
          if (exists) {
            outcome = { ok: false, error: "duplicate_name" };
            return s;
          }
          return { ...s, segments: [...s.segments, { ...input, id }] };
        });
        return outcome;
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

      addWhatsappTemplate(input) {
        const id = genId("wt");
        // New templates always start pending — created-in-app content has
        // no real Meta approval yet, so it must never be labeled approved.
        const tpl: WhatsappTemplate = { ...input, id, status: "pending", updatedAt: new Date().toISOString().slice(0, 10) };
        setState((s) => ({ ...s, whatsappTemplates: [tpl, ...s.whatsappTemplates] }));
        return id;
      },

      updateWhatsappTemplate(id, patch) {
        setState((s) => ({
          ...s,
          whatsappTemplates: s.whatsappTemplates.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString().slice(0, 10) } : t)),
        }));
      },

      deleteWhatsappTemplate(id) {
        setState((s) => ({ ...s, whatsappTemplates: s.whatsappTemplates.filter((t) => t.id !== id) }));
      },

      duplicateWhatsappTemplate(id) {
        setState((s) => {
          const src = s.whatsappTemplates.find((t) => t.id === id);
          if (!src) return s;
          // A duplicate is a new, unsubmitted template — it can't inherit
          // the source's approval even if the source was approved.
          const copy: WhatsappTemplate = { ...src, id: genId("wt"), name: `${src.name}_copy`, status: "pending", updatedAt: new Date().toISOString().slice(0, 10) };
          return { ...s, whatsappTemplates: [copy, ...s.whatsappTemplates] };
        });
      },

      incrementFormViews(formId) {
        setState((s) => ({ ...s, forms: s.forms.map((f) => (f.id === formId ? { ...f, views: f.views + 1 } : f)) }));
      },

      submitFormResponse(input) {
        const form = state.forms.find((f) => f.id === input.formId);
        if (!form) return { ok: false, error: "not_found" };
        if (form.status !== "active") return { ok: false, error: "not_published" };

        const email = input.email.trim().toLowerCase();
        const phone = input.phone.trim();
        const message = input.message.trim();

        if (form.collectEmail && (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
          return { ok: false, error: "invalid_email" };
        }
        if (form.collectPhone && phone.length < 7) {
          return { ok: false, error: "invalid_phone" };
        }
        if (form.collectMessage && !message) {
          return { ok: false, error: "missing_message" };
        }

        const marketingConsent = form.showMarketingConsent && input.marketingConsent;
        const consentChannel: FormSubmission["consentChannel"] = marketingConsent ? (email ? "email" : phone ? "sms" : "none") : "none";

        const submission: FormSubmission = {
          id: genId("resp"),
          formId: form.id,
          email,
          phone,
          message,
          marketingConsent,
          consentSource: `form:${form.id}`,
          consentChannel,
          at: new Date().toISOString(),
        };

        // The dedup check runs inside the updater — against the state at
        // commit time, not the (possibly stale) state this closure was
        // built with — so two near-simultaneous submits (a double-click,
        // a retried request) can't both slip past it and create two rows.
        let outcome: { ok: true } | { ok: false; error: string } = { ok: true };

        setState((s) => {
          const alreadySubmitted = s.formSubmissions.some(
            (r) => r.formId === form.id && ((email && r.email.toLowerCase() === email) || (phone && r.phone === phone)),
          );
          if (alreadySubmitted) {
            outcome = { ok: false, error: "duplicate" };
            return s;
          }

          const targetList = s.lists.find((l) => l.id === form.targetSegmentId);
          const listLabel = targetList?.name ?? { tr: "Tüm müşteriler", en: "All customers" };
          let subscribers = s.subscribers;

          if (email || phone) {
            const existing = email ? subscribers.find((sub) => sub.email.toLowerCase() === email) : undefined;
            if (existing) {
              subscribers = subscribers.map((sub) =>
                sub.id === existing.id
                  ? { ...sub, emailConsent: sub.emailConsent || (marketingConsent && !!email), smsConsent: sub.smsConsent || (marketingConsent && !!phone), phone: sub.phone || phone }
                  : sub,
              );
            } else {
              const newSub: Subscriber = {
                id: genId("u"),
                name: email ? email.split("@")[0] : (phone || "Yeni kayıt"),
                email,
                phone,
                list: listLabel,
                status: "active",
                joined: new Date().toISOString().slice(0, 10),
                opens: 0,
                ltv: 0,
                aov: 0,
                orders: 0,
                lastPurchase: null,
                emailConsent: marketingConsent && !!email,
                smsConsent: marketingConsent && !!phone,
                lastSms: null,
                smsEngagement: 0,
                whatsappConsent: false,
                lastWhatsapp: null,
                whatsappEngagement: 0,
              };
              subscribers = [newSub, ...subscribers];
            }
          }

          return {
            ...s,
            subscribers,
            formSubmissions: [submission, ...s.formSubmissions],
            forms: s.forms.map((f) => (f.id === form.id ? { ...f, submissions: f.submissions + 1 } : f)),
          };
        });

        return outcome;
      },

      unsubscribeEmail(email) {
        const target = email.trim().toLowerCase();
        setState((s) => ({
          ...s,
          subscribers: s.subscribers.map((sub) =>
            sub.email.toLowerCase() === target ? { ...sub, emailConsent: false, status: "unsubscribed" } : sub,
          ),
        }));
        // Idempotent by design — visiting a stale or already-used link is
        // never an error; unknown addresses are treated as already opted out.
        return { ok: true };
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
    [state, hydrated],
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
