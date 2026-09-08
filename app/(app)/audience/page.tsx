"use client";

import { useState } from "react";
import { Search, Plus, Users, ArrowUpRight, UserPlus, Filter, MessageCircle, MessageSquare, ShieldCheck, ShieldOff, X } from "lucide-react";
import { AreaChart, SegmentedBar } from "@/components/app/charts";
import { Customer360 } from "@/components/app/customer-360";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";
import { cn, formatCompact, formatDate, formatUsd, initials } from "@/lib/utils";
import {
  audienceMeta,
  growth,
  growthMeta,
  type Subscriber,
} from "@/lib/demo/data";

const SUB_STATUS: Record<Subscriber["status"], { tr: string; en: string; tone: string }> = {
  active: { tr: "aktif", en: "active", tone: "text-success bg-success/10" },
  unsubscribed: { tr: "çıktı", en: "unsubscribed", tone: "text-muted-foreground bg-muted" },
  bounced: { tr: "bounce", en: "bounced", tone: "text-destructive bg-destructive/10" },
};

export default function AudiencePage() {
  const { t, lang } = useLang();
  const { lists, segments, subscribers } = useStore();
  const [query, setQuery] = useState("");
  const [listFilter, setListFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Subscriber | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [segmentOpen, setSegmentOpen] = useState(false);

  const rows = subscribers.filter(
    (s) =>
      (listFilter === "all" || t(s.list) === listFilter) &&
      (!query || s.name.toLowerCase().includes(query.toLowerCase()) || s.email.toLowerCase().includes(query.toLowerCase())),
  );

  const meta = [
    { l: lang === "tr" ? "Toplam abone" : "Total subscribers", v: audienceMeta.total.toLocaleString("tr-TR"), c: "var(--color-chip-open)", d: `+${audienceMeta.growth30d}%` },
    { l: lang === "tr" ? "Etkin oranı" : "Engaged rate", v: `${audienceMeta.engaged}%`, c: "var(--color-chip-click)", d: null },
    { l: lang === "tr" ? "30g büyüme" : "30d growth", v: `+${audienceMeta.growth30d}%`, c: "var(--color-chip-revenue)", d: null },
    { l: lang === "tr" ? "Çıkış oranı" : "Unsub rate", v: `${audienceMeta.unsubRate}%`, c: "var(--color-chip-unsub)", d: null },
  ];

  const listNames = ["all", ...lists.map((l) => t(l.name))];

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{lang === "tr" ? "Kitle" : "Audience"}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr" ? "Listeler, segmentler ve aboneler — tek yerde." : "Lists, segments and subscribers — in one place."}
          </p>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <UserPlus className="h-4 w-4" />
          {lang === "tr" ? "Abone ekle" : "Add subscriber"}
        </button>
      </div>

      {/* Meta row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {meta.map((s) => (
          <div key={s.l} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: s.c }} />
              <p className="text-[12.5px] font-medium text-muted-foreground">{s.l}</p>
            </div>
            <div className="mt-2.5 flex items-end justify-between">
              <p className="tnum text-[24px] font-bold leading-none">{s.v}</p>
              {s.d && (
                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-success">
                  <ArrowUpRight className="h-3 w-3" />{s.d}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Growth + list split */}
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-display text-[15px] font-semibold tracking-tight">{t(growthMeta.title)}</h3>
              <p className="text-xs text-muted-foreground">{t(growthMeta.subtitle)}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
              <ArrowUpRight className="h-3 w-3" />{growthMeta.delta}
            </span>
          </div>
          <p className="mt-3 tnum text-2xl font-bold leading-none">{audienceMeta.total.toLocaleString("tr-TR")}</p>
          <div className="mt-4">
            <AreaChart data={growth.map((g) => g.value)} labels={growth.map((g) => g.label)} height={160} />
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Listeler" : "Lists"}</h3>
          <SegmentedBar
            className="mt-4"
            segments={lists.map((l) => ({ label: t(l.name), value: Math.round((l.count / audienceMeta.total) * 100), color: l.color }))}
          />
          <div className="mt-4 space-y-2">
            {lists.map((l) => (
              <div key={l.id} className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/30 px-3 py-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: l.color }} />
                <span className="text-[13px] font-medium">{t(l.name)}</span>
                <span className="tnum ml-auto text-[13px] font-semibold">{formatCompact(l.count)}</span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-success">
                  <ArrowUpRight className="h-3 w-3" />{l.growth}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Segments */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h3 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Segmentler" : "Segments"}</h3>
          <button
            onClick={() => setSegmentOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted"
          >
            <Plus className="h-3.5 w-3.5 text-muted-foreground" />
            {lang === "tr" ? "Segment oluştur" : "Create segment"}
          </button>
        </div>
        <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
          {segments.map((s) => (
            <div key={s.id} className="bg-card p-4">
              <p className="text-[13px] font-semibold">{t(s.name)}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{t(s.rule)}</p>
              <p className="tnum mt-2 text-lg font-bold">{s.count.toLocaleString("tr-TR")}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Subscribers table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-4">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Aboneler" : "Subscribers"}</h2>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === "tr" ? "Abone ara…" : "Search subscribers…"}
                className="w-32 bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-44"
              />
            </div>
            <button className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-muted">
              <Filter className="h-3.5 w-3.5 text-muted-foreground" />
              {lang === "tr" ? "Filtre" : "Filter"}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-4 py-2.5">
          {listNames.map((name) => {
            const on = listFilter === name;
            const label = name === "all" ? (lang === "tr" ? "Tümü" : "All") : name;
            return (
              <button
                key={name}
                onClick={() => setListFilter(name)}
                className={cn(
                  "inline-flex items-center rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors",
                  on ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="label-mono py-2.5 pl-4 font-medium text-muted-foreground">{lang === "tr" ? "Abone" : "Subscriber"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Liste" : "List"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Telefon" : "Phone"}</th>
                <th className="label-mono py-2.5 text-center font-medium text-muted-foreground">{lang === "tr" ? "Onay" : "Consent"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">LTV</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Katıldı" : "Joined"}</th>
                <th className="label-mono py-2.5 pr-4 text-right font-medium text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => {
                const st = SUB_STATUS[s.status];
                return (
                  <tr
                    key={s.id}
                    onClick={() => setSelected(s)}
                    className="cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50"
                  >
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white" style={{ backgroundImage: "var(--grad-brand)" }}>
                          {initials(s.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold leading-tight">{s.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3"><span className="inline-flex rounded-full border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{t(s.list)}</span></td>
                    <td className="py-3 text-[12.5px] text-muted-foreground">{s.phone}</td>
                    <td className="py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        {s.emailConsent ? <ShieldCheck className="h-3.5 w-3.5 text-success" /> : <ShieldOff className="h-3.5 w-3.5 text-muted-foreground/50" />}
                        {s.smsConsent ? <MessageCircle className="h-3.5 w-3.5 text-[color:var(--color-chip-click)]" /> : <MessageCircle className="h-3.5 w-3.5 text-muted-foreground/30" />}
                        {s.whatsappConsent ? <MessageSquare className="h-3.5 w-3.5 text-success" /> : <MessageSquare className="h-3.5 w-3.5 text-muted-foreground/30" />}
                      </div>
                    </td>
                    <td className="py-3 text-right"><span className="tnum font-medium">{s.ltv > 0 ? formatUsd(s.ltv) : "—"}</span></td>
                    <td className="py-3 text-[13px] text-muted-foreground">{formatDate(s.joined)}</td>
                    <td className="py-3 pr-4 text-right">
                      <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold capitalize", st.tone)}>
                        {lang === "tr" ? st.tr : st.en}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-muted-foreground">
                    {lang === "tr" ? "Bu filtreyle abone yok." : "No subscribers match this filter."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 px-5 py-4 text-sm text-muted-foreground">
        <Users className="h-4 w-4 text-primary" />
        {lang === "tr"
          ? "Demo modda örnek aboneler gösteriliyor. Supabase'i bağlayınca gerçek listeler buraya düşer."
          : "Showing sample subscribers in demo mode. Connect Supabase and your real lists land here."}
      </div>

      {selected && <Customer360 customer={selected} onClose={() => setSelected(null)} lang={lang} />}
      {addOpen && <AddSubscriberModal lists={lists} lang={lang} onClose={() => setAddOpen(false)} />}
      {segmentOpen && <CreateSegmentModal subscribers={subscribers} lang={lang} onClose={() => setSegmentOpen(false)} />}
    </div>
  );
}

type ListLike = { id: string; name: { tr: string; en: string } };

function AddSubscriberModal({ lists, lang, onClose }: { lists: ListLike[]; lang: "tr" | "en"; onClose: () => void }) {
  const { addSubscriber } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [listId, setListId] = useState(lists[0]?.id ?? "");
  const [emailConsent, setEmailConsent] = useState(true);
  const [smsConsent, setSmsConsent] = useState(false);
  const [whatsappConsent, setWhatsappConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function submit() {
    if (!name.trim()) return setError(lang === "tr" ? "İsim gerekli." : "Name is required.");
    const list = lists.find((l) => l.id === listId);
    const result = addSubscriber({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      list: list ? list.name : { tr: "Tüm müşteriler", en: "All customers" },
      status: "active",
      joined: new Date().toISOString().slice(0, 10),
      opens: 0,
      ltv: 0,
      aov: 0,
      orders: 0,
      lastPurchase: null,
      emailConsent,
      smsConsent,
      whatsappConsent,
      lastSms: null,
      smsEngagement: 0,
      lastWhatsapp: null,
      whatsappEngagement: 0,
    });
    if (!result.ok) {
      setError(
        result.error === "invalid_email"
          ? (lang === "tr" ? "Geçerli bir e-posta adresi gir." : "Enter a valid email address.")
          : (lang === "tr" ? "Bu e-posta zaten kayıtlı." : "That email is already registered."),
      );
      return;
    }
    setError(null);
    setSaved(true);
    setTimeout(onClose, 700);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold tracking-tight">{lang === "tr" ? "Abone ekle" : "Add subscriber"}</h2>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3.5">
          <ModalField label={lang === "tr" ? "Ad Soyad" : "Full name"}>
            <input value={name} onChange={(e) => setName(e.target.value)} className={modalInputCls} />
          </ModalField>
          <ModalField label={lang === "tr" ? "E-posta" : "Email"}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="name@company.com" className={modalInputCls} />
          </ModalField>
          <ModalField label={lang === "tr" ? "Telefon" : "Phone"}>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+90 5xx xxx xx xx" className={modalInputCls} />
          </ModalField>
          <ModalField label={lang === "tr" ? "Liste" : "List"}>
            <select value={listId} onChange={(e) => setListId(e.target.value)} className={modalInputCls}>
              {lists.map((l) => (
                <option key={l.id} value={l.id}>{l.name[lang]}</option>
              ))}
            </select>
          </ModalField>
          <div className="grid grid-cols-3 gap-2 text-[12.5px]">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={emailConsent} onChange={(e) => setEmailConsent(e.target.checked)} /> Email</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={smsConsent} onChange={(e) => setSmsConsent(e.target.checked)} /> SMS</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={whatsappConsent} onChange={(e) => setWhatsappConsent(e.target.checked)} /> WhatsApp</label>
          </div>
          {error && <p className="text-[12.5px] font-medium text-destructive">{error}</p>}
          {saved && <p className="text-[12.5px] font-medium text-success">{lang === "tr" ? "Abone eklendi." : "Subscriber added."}</p>}
        </div>
        <button
          onClick={submit}
          className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <UserPlus className="h-4 w-4" />
          {lang === "tr" ? "Ekle" : "Add"}
        </button>
      </div>
    </div>
  );
}

type RuleField = "ltv_gte" | "orders_gte" | "email_consent" | "sms_consent" | "whatsapp_consent" | "status_active";

const RULE_FIELDS: { id: RuleField; tr: string; en: string; needsValue: boolean }[] = [
  { id: "ltv_gte", tr: "LTV en az", en: "LTV at least", needsValue: true },
  { id: "orders_gte", tr: "Sipariş sayısı en az", en: "Orders at least", needsValue: true },
  { id: "email_consent", tr: "Email onayı var", en: "Has email consent", needsValue: false },
  { id: "sms_consent", tr: "SMS onayı var", en: "Has SMS consent", needsValue: false },
  { id: "whatsapp_consent", tr: "WhatsApp onayı var", en: "Has WhatsApp consent", needsValue: false },
  { id: "status_active", tr: "Durumu aktif", en: "Status is active", needsValue: false },
];

function matchesRule(s: Subscriber, field: RuleField, value: number): boolean {
  switch (field) {
    case "ltv_gte": return s.ltv >= value;
    case "orders_gte": return s.orders >= value;
    case "email_consent": return s.emailConsent;
    case "sms_consent": return s.smsConsent;
    case "whatsapp_consent": return s.whatsappConsent;
    case "status_active": return s.status === "active";
  }
}

function CreateSegmentModal({ subscribers, lang, onClose }: { subscribers: Subscriber[]; lang: "tr" | "en"; onClose: () => void }) {
  const { addSegment } = useStore();
  const [name, setName] = useState("");
  const [field, setField] = useState<RuleField>("ltv_gte");
  const [value, setValue] = useState(100);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const fieldMeta = RULE_FIELDS.find((f) => f.id === field)!;
  const count = subscribers.filter((s) => matchesRule(s, field, value)).length;
  const ruleLabel = fieldMeta.needsValue ? `${fieldMeta[lang]} ${value}` : fieldMeta[lang];

  function submit() {
    if (!name.trim()) return setError(lang === "tr" ? "Segment adı gerekli." : "Segment name is required.");
    const result = addSegment({ name: { tr: name.trim(), en: name.trim() }, rule: { tr: ruleLabel, en: ruleLabel }, count });
    if (!result.ok) {
      setError(result.error === "duplicate_name" ? (lang === "tr" ? "Bu isimde bir liste/segment zaten var." : "A list/segment with this name already exists.") : (lang === "tr" ? "Geçerli bir ad gir." : "Enter a valid name."));
      return;
    }
    setError(null);
    setSaved(true);
    setTimeout(onClose, 700);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold tracking-tight">{lang === "tr" ? "Segment oluştur" : "Create segment"}</h2>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3.5">
          <ModalField label={lang === "tr" ? "Segment adı" : "Segment name"}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={lang === "tr" ? "ör. Yüksek harcayanlar" : "e.g. Big spenders"} className={modalInputCls} />
          </ModalField>
          <ModalField label={lang === "tr" ? "Kural" : "Rule"}>
            <select value={field} onChange={(e) => setField(e.target.value as RuleField)} className={modalInputCls}>
              {RULE_FIELDS.map((f) => (
                <option key={f.id} value={f.id}>{f[lang]}</option>
              ))}
            </select>
          </ModalField>
          {fieldMeta.needsValue && (
            <ModalField label={lang === "tr" ? "Değer" : "Value"}>
              <input type="number" min={0} value={value} onChange={(e) => setValue(Number(e.target.value))} className={modalInputCls} />
            </ModalField>
          )}
          <div className="rounded-xl border border-border bg-muted/30 p-3">
            <p className="text-[11px] text-muted-foreground">{lang === "tr" ? "Bu kuralla eşleşen müşteri" : "Customers matching this rule"}</p>
            <p className="tnum mt-1 text-lg font-bold leading-none">{count.toLocaleString("tr-TR")}</p>
          </div>
          {error && <p className="text-[12.5px] font-medium text-destructive">{error}</p>}
          {saved && <p className="text-[12.5px] font-medium text-success">{lang === "tr" ? "Segment oluşturuldu." : "Segment created."}</p>}
        </div>
        <button
          onClick={submit}
          className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          {lang === "tr" ? "Oluştur" : "Create"}
        </button>
      </div>
    </div>
  );
}

const modalInputCls = "h-10 w-full rounded-lg border border-input bg-card px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function ModalField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[12.5px] font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}
