"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutTemplate,
  Search,
  Plus,
  Copy,
  Pencil,
  Trash2,
  Eye,
  X,
  Mail,
  MessageCircle,
  MessageSquare,
  Workflow,
  Archive,
  ArchiveRestore,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { useStore } from "@/lib/store";
import { cn, formatDate } from "@/lib/utils";
import { EmailBlockPreview } from "@/components/app/email-composer";
import type { EmailTemplate, SmsTemplate, WhatsappTemplate, TemplateLibraryCategory, TemplateCategory, TemplateStatus } from "@/lib/demo/data";

type ChannelFilter = "all" | "email" | "sms" | "whatsapp" | "automation";
type LibraryItem =
  | { kind: "email"; item: EmailTemplate }
  | { kind: "sms"; item: SmsTemplate }
  | { kind: "whatsapp"; item: WhatsappTemplate };

const CATEGORIES: TemplateLibraryCategory[] = ["Hoş Geldin", "Sepet", "Win-back", "Satış", "VIP", "Bilgilendirme", "Satın Alma Sonrası", "Ürün Lansmanı", "Yeniden Sipariş"];

// WhatsApp templates use Meta's own approval taxonomy — a separate concept
// from the Email/SMS content categories above, so it isn't merged into
// CATEGORIES and the category dropdown doesn't filter WhatsApp rows.
const WA_CATEGORY_LABEL: Record<TemplateCategory, { tr: string; en: string }> = {
  marketing: { tr: "Pazarlama", en: "Marketing" },
  utility: { tr: "İşlemsel", en: "Utility" },
  authentication: { tr: "Doğrulama", en: "Authentication" },
};

const WA_STATUS_META: Record<TemplateStatus, { tr: string; en: string; tone: string; icon: typeof CheckCircle2 }> = {
  approved: { tr: "onaylı (demo)", en: "approved (demo)", tone: "text-success bg-success/10", icon: CheckCircle2 },
  pending: { tr: "incelemede", en: "pending", tone: "text-warning-foreground bg-warning/15", icon: Clock },
  rejected: { tr: "reddedildi", en: "rejected", tone: "text-destructive bg-destructive/10", icon: XCircle },
};

export default function TemplatesPage() {
  const { lang } = useLang();
  const router = useRouter();
  const {
    emailTemplates, smsTemplates, whatsappTemplates,
    deleteEmailTemplate, duplicateEmailTemplate, updateEmailTemplate,
    deleteSmsTemplate, duplicateSmsTemplate, updateSmsTemplate,
    deleteWhatsappTemplate, duplicateWhatsappTemplate, updateWhatsappTemplate,
  } = useStore();
  const [channel, setChannel] = useState<ChannelFilter>("all");
  const [category, setCategory] = useState<"all" | TemplateLibraryCategory>("all");
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<LibraryItem | null>(null);
  const [previewing, setPreviewing] = useState<LibraryItem | null>(null);
  const [deleting, setDeleting] = useState<LibraryItem | null>(null);

  const all: LibraryItem[] = [
    ...emailTemplates.map((item): LibraryItem => ({ kind: "email", item })),
    ...smsTemplates.map((item): LibraryItem => ({ kind: "sms", item })),
    ...whatsappTemplates.map((item): LibraryItem => ({ kind: "whatsapp", item })),
  ];

  const rows = all.filter((row) => {
    if (!!row.item.archived !== showArchived) return false;
    if (channel === "email" && row.kind !== "email") return false;
    if (channel === "sms" && row.kind !== "sms") return false;
    if (channel === "whatsapp" && row.kind !== "whatsapp") return false;
    if (channel === "automation" && !row.item.usableInAutomation) return false;
    // WhatsApp uses Meta's own category taxonomy, not the Email/SMS content
    // categories this dropdown filters — so it never hides WhatsApp rows.
    if (category !== "all" && row.kind !== "whatsapp" && row.item.category !== category) return false;
    if (query && !row.item.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  function useTemplate(row: LibraryItem) {
    if (row.kind === "email") router.push(`/email?template=${row.item.id}`);
    else if (row.kind === "sms") router.push(`/sms?template=${row.item.id}`);
    else router.push(`/whatsapp?template=${row.item.id}`);
  }

  function remove(row: LibraryItem) {
    if (row.kind === "email") deleteEmailTemplate(row.item.id);
    else if (row.kind === "sms") deleteSmsTemplate(row.item.id);
    else deleteWhatsappTemplate(row.item.id);
  }

  function duplicate(row: LibraryItem) {
    if (row.kind === "email") duplicateEmailTemplate(row.item.id);
    else if (row.kind === "sms") duplicateSmsTemplate(row.item.id);
    else duplicateWhatsappTemplate(row.item.id);
  }

  function toggleArchived(row: LibraryItem) {
    const archived = !row.item.archived;
    if (row.kind === "email") updateEmailTemplate(row.item.id, { archived });
    else if (row.kind === "sms") updateSmsTemplate(row.item.id, { archived });
    else updateWhatsappTemplate(row.item.id, { archived });
  }

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{lang === "tr" ? "Şablonlar" : "Templates"}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr" ? "Email, SMS ve WhatsApp kampanyaları için yeniden kullanılabilir şablonlar." : "Reusable templates for your Email, SMS and WhatsApp campaigns."}
          </p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          {lang === "tr" ? "Yeni şablon" : "New template"}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {(["all", "email", "sms", "whatsapp", "automation"] as ChannelFilter[]).map((c) => {
          const label = c === "all" ? (lang === "tr" ? "Tüm Şablonlar" : "All templates") : c === "email" ? "Email" : c === "sms" ? "SMS" : c === "whatsapp" ? "WhatsApp" : (lang === "tr" ? "Otomasyon" : "Automation");
          const on = channel === c;
          return (
            <button
              key={c}
              onClick={() => setChannel(c)}
              className={cn(
                "inline-flex items-center rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
                on ? "bg-primary text-primary-foreground" : "border border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {label}
            </button>
          );
        })}
        <button
          onClick={() => setShowArchived((v) => !v)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors",
            showArchived ? "bg-muted text-foreground" : "border border-border bg-card text-muted-foreground hover:text-foreground",
          )}
        >
          <Archive className="h-3.5 w-3.5" />
          {lang === "tr" ? "Arşivlenenler" : "Archived"}
        </button>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "all" | TemplateLibraryCategory)}
            className="h-9 rounded-lg border border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="all">{lang === "tr" ? "Tüm kategoriler" : "All categories"}</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === "tr" ? "Şablon ara…" : "Search templates…"}
              className="w-32 bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-44"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => (
          <div key={row.item.id} className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <span className={cn(
                "grid h-8 w-8 shrink-0 place-items-center rounded-lg",
                row.kind === "email" ? "bg-primary/10 text-primary"
                  : row.kind === "sms" ? "bg-[color:var(--color-chip-click)]/10 text-[color:var(--color-chip-click)]"
                    : "bg-success/10 text-success",
              )}>
                {row.kind === "email" ? <Mail className="h-4 w-4" /> : row.kind === "sms" ? <MessageCircle className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[13.5px] font-semibold leading-tight">{row.item.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {row.kind === "whatsapp" ? WA_CATEGORY_LABEL[row.item.category][lang] : row.item.category} · {formatDate(row.item.updatedAt)}
                </p>
              </div>
              {row.kind === "whatsapp" ? (
                (() => {
                  const st = WA_STATUS_META[row.item.status];
                  const StIcon = st.icon;
                  return (
                    <span className={cn("ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold", st.tone)}>
                      <StIcon className="h-3 w-3" />
                      {lang === "tr" ? st.tr : st.en}
                    </span>
                  );
                })()
              ) : row.item.usableInAutomation && (
                <span className="ml-auto grid h-6 w-6 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground" title={lang === "tr" ? "Otomasyonlarda kullanılabilir" : "Usable in automations"}>
                  <Workflow className="h-3.5 w-3.5" />
                </span>
              )}
            </div>

            <div className="mt-3 flex-1 rounded-xl bg-muted/30 p-3">
              {row.kind === "email" ? (
                <>
                  <p className="truncate text-[11.5px] font-medium">{row.item.subject}</p>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-muted-foreground">{row.item.previewText}</p>
                </>
              ) : (
                <p className="line-clamp-3 text-[11.5px] text-muted-foreground">{row.item.body}</p>
              )}
            </div>

            <div className="mt-3 flex items-center gap-1.5 border-t border-border pt-3">
              <button
                onClick={() => useTemplate(row)}
                disabled={row.kind === "whatsapp" && row.item.status !== "approved"}
                title={row.kind === "whatsapp" && row.item.status !== "approved" ? (lang === "tr" ? "Kullanmadan önce onaylanması gerekiyor" : "Needs approval before it can be used") : undefined}
                className="inline-flex h-8 flex-1 items-center justify-center gap-1 rounded-lg bg-primary text-[12px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {lang === "tr" ? "Kullan" : "Use"}
              </button>
              <button onClick={() => setPreviewing(row)} aria-label={lang === "tr" ? "Önizle" : "Preview"} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                <Eye className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => setEditing(row)} aria-label={lang === "tr" ? "Düzenle" : "Edit"} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => duplicate(row)} aria-label={lang === "tr" ? "Kopyala" : "Duplicate"} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                <Copy className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => toggleArchived(row)}
                aria-label={row.item.archived ? (lang === "tr" ? "Arşivden çıkar" : "Unarchive") : (lang === "tr" ? "Arşivle" : "Archive")}
                title={row.item.archived ? (lang === "tr" ? "Arşivden çıkar" : "Unarchive") : (lang === "tr" ? "Arşivle" : "Archive")}
                className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {row.item.archived ? <ArchiveRestore className="h-3.5 w-3.5" /> : <Archive className="h-3.5 w-3.5" />}
              </button>
              <button onClick={() => setDeleting(row)} aria-label={lang === "tr" ? "Sil" : "Delete"} className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
        {rows.length === 0 && (
          <div className="col-span-full rounded-2xl border border-dashed border-border bg-card/50 py-10 text-center text-sm text-muted-foreground">
            <LayoutTemplate className="mx-auto mb-2 h-6 w-6 text-muted-foreground/50" />
            {lang === "tr" ? "Bu filtreyle şablon yok." : "No templates match this filter."}
          </div>
        )}
      </div>

      {(creating || editing) && (
        <TemplateEditorModal
          existing={editing}
          lang={lang}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}
      {previewing && <TemplatePreviewModal row={previewing} lang={lang} onClose={() => setPreviewing(null)} />}
      {deleting && (
        <DeleteConfirmModal
          name={deleting.item.name}
          lang={lang}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            remove(deleting);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function TemplateEditorModal({ existing, lang, onClose }: { existing: LibraryItem | null; lang: "tr" | "en"; onClose: () => void }) {
  const { addEmailTemplate, updateEmailTemplate, addSmsTemplate, updateSmsTemplate, addWhatsappTemplate, updateWhatsappTemplate } = useStore();
  const [channel, setChannel] = useState<"email" | "sms" | "whatsapp">(existing?.kind ?? "email");
  const [name, setName] = useState(existing?.item.name ?? "");
  const [category, setCategory] = useState<TemplateLibraryCategory>(
    existing?.kind === "email" || existing?.kind === "sms" ? existing.item.category : "Satış",
  );
  const [waCategory, setWaCategory] = useState<TemplateCategory>(existing?.kind === "whatsapp" ? existing.item.category : "marketing");
  const [subject, setSubject] = useState(existing?.kind === "email" ? existing.item.subject : "");
  const [previewText, setPreviewText] = useState(existing?.kind === "email" ? existing.item.previewText : "");
  const [heroText, setHeroText] = useState(existing?.kind === "email" ? (existing.item.blocks.find((b) => b.kind === "hero")?.text ?? "") : "");
  const [bodyText, setBodyText] = useState(
    existing?.kind === "email" ? (existing.item.blocks.find((b) => b.kind === "text")?.text ?? "")
      : existing?.kind === "sms" || existing?.kind === "whatsapp" ? existing.item.body : "",
  );
  const [ctaText, setCtaText] = useState(existing?.kind === "email" ? (existing.item.blocks.find((b) => b.kind === "button")?.text ?? "") : "");
  const [ctaUrl, setCtaUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function submit() {
    if (!name.trim()) return setError(lang === "tr" ? "Şablon adı gerekli." : "Template name is required.");
    if (channel === "email" && !subject.trim()) return setError(lang === "tr" ? "Konu satırı gerekli." : "Subject line is required.");
    if ((channel === "sms" || channel === "whatsapp") && !bodyText.trim()) return setError(lang === "tr" ? "İçerik gerekli." : "Content is required.");
    if (channel === "whatsapp" && !/^[a-z0-9_]+$/.test(name.trim())) {
      return setError(lang === "tr" ? "Şablon adı yalnızca küçük harf, rakam ve alt çizgi (_) içerebilir — Meta kuralı." : "Template name may only use lowercase letters, digits and underscores — Meta's naming rule.");
    }
    setError(null);

    if (channel === "email") {
      const blocks = [
        { kind: "logo" as const },
        ...(heroText.trim() ? [{ kind: "hero" as const, text: heroText.trim() }] : []),
        ...(bodyText.trim() ? [{ kind: "text" as const, text: bodyText.trim() }] : []),
        ...(ctaText.trim() ? [{ kind: "button" as const, text: ctaText.trim() }] : []),
        { kind: "footer" as const },
      ];
      const payload = { name: name.trim(), category, subject: subject.trim(), previewText: previewText.trim(), blocks };
      if (existing?.kind === "email") updateEmailTemplate(existing.item.id, payload);
      else addEmailTemplate(payload);
    } else if (channel === "sms") {
      const payload = { name: name.trim(), category, body: bodyText.trim() };
      if (existing?.kind === "sms") updateSmsTemplate(existing.item.id, payload);
      else addSmsTemplate(payload);
    } else {
      if (existing?.kind === "whatsapp") updateWhatsappTemplate(existing.item.id, { name: name.trim(), category: waCategory, body: bodyText.trim() });
      else addWhatsappTemplate({ name: name.trim(), category: waCategory, body: bodyText.trim() });
    }
    setSaved(true);
    setTimeout(onClose, 700);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold tracking-tight">
            {existing ? (lang === "tr" ? "Şablonu düzenle" : "Edit template") : (lang === "tr" ? "Yeni şablon" : "New template")}
          </h2>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3.5">
          <ModalField label={lang === "tr" ? "Şablon adı" : "Template name"}>
            <input
              value={name}
              onChange={(e) => setName(channel === "whatsapp" ? e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "_") : e.target.value)}
              placeholder={channel === "whatsapp" ? "ör. cart_reminder_tr" : undefined}
              className={cn(modalInputCls, channel === "whatsapp" && "font-mono")}
            />
          </ModalField>
          <div className="grid grid-cols-2 gap-3">
            <ModalField label={lang === "tr" ? "Kanal" : "Channel"}>
              <select value={channel} onChange={(e) => setChannel(e.target.value as "email" | "sms" | "whatsapp")} disabled={!!existing} className={cn(modalInputCls, existing && "opacity-60")}>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </ModalField>
            {channel === "whatsapp" ? (
              <ModalField label={lang === "tr" ? "Kategori (Meta)" : "Category (Meta)"}>
                <select value={waCategory} onChange={(e) => setWaCategory(e.target.value as TemplateCategory)} className={modalInputCls}>
                  <option value="marketing">{WA_CATEGORY_LABEL.marketing[lang]}</option>
                  <option value="utility">{WA_CATEGORY_LABEL.utility[lang]}</option>
                  <option value="authentication">{WA_CATEGORY_LABEL.authentication[lang]}</option>
                </select>
              </ModalField>
            ) : (
              <ModalField label={lang === "tr" ? "Kategori" : "Category"}>
                <select value={category} onChange={(e) => setCategory(e.target.value as TemplateLibraryCategory)} className={modalInputCls}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </ModalField>
            )}
          </div>

          {channel === "email" && (
            <>
              <ModalField label={lang === "tr" ? "Konu satırı" : "Subject line"}>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} className={modalInputCls} />
              </ModalField>
              <ModalField label={lang === "tr" ? "Ön başlık" : "Preview text"}>
                <input value={previewText} onChange={(e) => setPreviewText(e.target.value)} className={modalInputCls} />
              </ModalField>
              <ModalField label={lang === "tr" ? "Başlık (hero)" : "Hero headline"}>
                <input value={heroText} onChange={(e) => setHeroText(e.target.value)} className={modalInputCls} />
              </ModalField>
            </>
          )}

          <ModalField label={lang === "tr" ? "İçerik" : "Content"}>
            <textarea value={bodyText} onChange={(e) => setBodyText(e.target.value)} rows={channel === "email" ? 3 : 4} className={cn(modalInputCls, "h-auto resize-none py-2")} />
            {channel === "sms" && (
              <p className="mt-1 text-right text-[11px] tabular-nums text-muted-foreground">{bodyText.length} {lang === "tr" ? "karakter" : "characters"}</p>
            )}
            {channel === "whatsapp" && (
              <p className="mt-1 text-[11px] text-muted-foreground">
                {lang === "tr" ? "Kişiselleştirme için {{1}}, {{2}}… kullan — Meta'nın numaralı parametre kuralı." : "Use {{1}}, {{2}}… for personalization — Meta's numbered-parameter rule."}
              </p>
            )}
          </ModalField>

          {channel === "whatsapp" && !existing && (
            <p className="rounded-lg bg-muted/40 px-3 py-2 text-[11px] text-muted-foreground">
              {lang === "tr"
                ? "Yeni şablonlar \"incelemede\" olarak kaydedilir. Gerçek onay, bağlı bir WhatsApp Business hesabında Meta tarafından verilir."
                : "New templates save as \"pending\". Real approval is granted by Meta on a connected WhatsApp Business account."}
            </p>
          )}

          {channel === "email" && (
            <div className="grid grid-cols-2 gap-3">
              <ModalField label={lang === "tr" ? "CTA metni" : "CTA text"}>
                <input value={ctaText} onChange={(e) => setCtaText(e.target.value)} className={modalInputCls} />
              </ModalField>
              <ModalField label={lang === "tr" ? "CTA URL" : "CTA URL"}>
                <input value={ctaUrl} onChange={(e) => setCtaUrl(e.target.value)} placeholder="https://" className={modalInputCls} />
              </ModalField>
            </div>
          )}

          {error && <p className="text-[12.5px] font-medium text-destructive">{error}</p>}
          {saved && <p className="text-[12.5px] font-medium text-success">{lang === "tr" ? "Şablon kaydedildi." : "Template saved."}</p>}
        </div>
        <button onClick={submit} className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          {lang === "tr" ? "Kaydet" : "Save"}
        </button>
      </div>
    </div>
  );
}

function TemplatePreviewModal({ row, lang, onClose }: { row: LibraryItem; lang: "tr" | "en"; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[15px] font-bold tracking-tight">{lang === "tr" ? "Önizleme" : "Preview"}</h2>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        {row.kind === "email" ? (
          <div className="mt-4 space-y-3 rounded-xl border border-border bg-muted/20 p-4">
            <p className="text-[11.5px] font-semibold">{row.item.subject}</p>
            {row.item.blocks.map((b, i) => <EmailBlockPreview key={i} block={b} unsubscribeEmail="ornek@musteri.com" />)}
          </div>
        ) : row.kind === "sms" ? (
          <div className="mt-4 rounded-2xl border border-border bg-muted/20 p-4">
            <div className="rounded-2xl rounded-tl-sm bg-card p-3 text-[13px] shadow-soft">{row.item.body}</div>
            <p className="mt-2 text-right text-[11px] text-muted-foreground">{row.item.body.length} {lang === "tr" ? "karakter" : "characters"}</p>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-border bg-muted/20 p-4">
            <div className="flex items-center gap-2">
              <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold", WA_STATUS_META[row.item.status].tone)}>
                {lang === "tr" ? WA_STATUS_META[row.item.status].tr : WA_STATUS_META[row.item.status].en}
              </span>
              <span className="text-[11px] text-muted-foreground">{WA_CATEGORY_LABEL[row.item.category][lang]}</span>
            </div>
            <div className="mt-3 rounded-2xl rounded-tl-sm bg-card p-3 text-[13px] shadow-soft">{row.item.body}</div>
          </div>
        )}
      </div>
    </div>
  );
}

function DeleteConfirmModal({ name, lang, onCancel, onConfirm }: { name: string; lang: "tr" | "en"; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-[15px] font-bold tracking-tight">{lang === "tr" ? "Şablonu sil" : "Delete template"}</h2>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {lang === "tr" ? `"${name}" şablonunu silmek istediğine emin misin?` : `Delete "${name}"? This can't be undone.`}
        </p>
        <div className="mt-4 flex gap-2">
          <button onClick={onCancel} className="h-9 flex-1 rounded-lg border border-border bg-card text-[13px] font-medium text-foreground transition-colors hover:bg-muted">
            {lang === "tr" ? "Vazgeç" : "Cancel"}
          </button>
          <button onClick={onConfirm} className="h-9 flex-1 rounded-lg bg-destructive text-[13px] font-semibold text-destructive-foreground transition-opacity hover:opacity-90">
            {lang === "tr" ? "Sil" : "Delete"}
          </button>
        </div>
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
