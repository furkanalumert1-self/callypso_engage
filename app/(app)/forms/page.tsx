"use client";

import { useMemo, useState } from "react";
import {
  ClipboardList,
  Search,
  Plus,
  Copy,
  Pencil,
  Trash2,
  Power,
  Eye,
  X,
  Monitor,
  Smartphone,
} from "lucide-react";
import { useLang } from "@/components/i18n/language-provider";
import { useStore, audienceOptions } from "@/lib/store";
import { cn, formatDate, formatCompact, formatRate } from "@/lib/utils";
import {
  FORM_TYPE_LABEL,
  FORM_STATUS_LABEL,
  type FormType,
  type FormStatus,
  type EngageForm,
} from "@/lib/demo/data";

const TYPE_TONE: Record<FormType, string> = {
  popup: "text-primary bg-primary/10",
  embedded: "text-[color:var(--color-chip-click)] bg-[color:var(--color-chip-click)]/10",
  landing: "text-success bg-success/10",
};

const STATUS_TONE: Record<FormStatus, string> = {
  active: "text-success bg-success/10",
  draft: "text-muted-foreground bg-muted",
  paused: "text-warning-foreground bg-warning/15",
};

export default function FormsPage() {
  const { lang } = useLang();
  const { forms, lists, segments, deleteForm, duplicateForm, updateForm } = useStore();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | FormType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | FormStatus>("all");
  const [editing, setEditing] = useState<EngageForm | null>(null);
  const [creating, setCreating] = useState(false);
  const [previewing, setPreviewing] = useState<EngageForm | null>(null);
  const [deleting, setDeleting] = useState<EngageForm | null>(null);

  const audiences = useMemo(() => audienceOptions(lists, segments, lang), [lists, segments, lang]);

  const rows = forms.filter(
    (f) =>
      (typeFilter === "all" || f.type === typeFilter) &&
      (statusFilter === "all" || f.status === statusFilter) &&
      (!query || f.name.toLowerCase().includes(query.toLowerCase())),
  );

  const activeCount = forms.filter((f) => f.status === "active").length;
  const totalViews = forms.reduce((sum, f) => sum + f.views, 0);
  const totalSubmissions = forms.reduce((sum, f) => sum + f.submissions, 0);
  const avgConversion = totalViews > 0 ? (totalSubmissions / totalViews) * 100 : 0;

  const kpis = [
    { l: lang === "tr" ? "Aktif Formlar" : "Active forms", v: String(activeCount) },
    { l: lang === "tr" ? "Toplam Görüntülenme" : "Total views", v: formatCompact(totalViews) },
    { l: lang === "tr" ? "Yeni Kayıt" : "New submissions", v: formatCompact(totalSubmissions) },
    { l: lang === "tr" ? "Ortalama Dönüşüm" : "Avg conversion", v: formatRate(avgConversion) },
  ];

  function audienceLabel(id: string) {
    return audiences.find((a) => a.id === id)?.label ?? "—";
  }

  return (
    <div className="mx-auto max-w-[1400px] animate-fade-in space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">{lang === "tr" ? "Formlar" : "Forms"}</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {lang === "tr"
              ? "Popup, gömülü ve açılış sayfası formlarıyla yeni abone topla."
              : "Collect new subscribers with popup, embedded and landing page forms."}
          </p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          {lang === "tr" ? "Yeni form" : "New form"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.l} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <p className="text-[12.5px] font-medium text-muted-foreground">{k.l}</p>
            <p className="tnum mt-2.5 text-[24px] font-bold leading-none">{k.v}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border p-4">
          <h2 className="font-display text-[15px] font-semibold tracking-tight">{lang === "tr" ? "Tüm formlar" : "All forms"}</h2>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === "tr" ? "Form ara…" : "Search forms…"}
                className="w-32 bg-transparent text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:w-44"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "all" | FormType)}
              className="h-9 rounded-lg border border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">{lang === "tr" ? "Tüm tipler" : "All types"}</option>
              {(Object.keys(FORM_TYPE_LABEL) as FormType[]).map((t) => (
                <option key={t} value={t}>{FORM_TYPE_LABEL[t][lang]}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | FormStatus)}
              className="h-9 rounded-lg border border-border bg-card px-2.5 text-[12.5px] font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="all">{lang === "tr" ? "Tüm durumlar" : "All statuses"}</option>
              {(Object.keys(FORM_STATUS_LABEL) as FormStatus[]).map((s) => (
                <option key={s} value={s}>{FORM_STATUS_LABEL[s][lang]}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="label-mono py-2.5 pl-4 font-medium text-muted-foreground">{lang === "tr" ? "Form adı" : "Form name"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Tip" : "Type"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Görüntülenme" : "Views"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Dönüşüm" : "Conversion"}</th>
                <th className="label-mono py-2.5 text-right font-medium text-muted-foreground">{lang === "tr" ? "Kayıt" : "Submissions"}</th>
                <th className="label-mono py-2.5 font-medium text-muted-foreground">{lang === "tr" ? "Güncellendi" : "Updated"}</th>
                <th className="label-mono py-2.5 pr-4 text-right font-medium text-muted-foreground">{lang === "tr" ? "İşlemler" : "Actions"}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((f) => {
                const conv = f.views > 0 ? (f.submissions / f.views) * 100 : 0;
                return (
                  <tr key={f.id} className="border-b border-border/60 transition-colors last:border-0 hover:bg-muted/50">
                    <td className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                          <ClipboardList className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold leading-tight">{f.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{audienceLabel(f.targetSegmentId)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3">
                      <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold", TYPE_TONE[f.type])}>
                        {FORM_TYPE_LABEL[f.type][lang]}
                      </span>
                    </td>
                    <td className="py-3">
                      <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[10.5px] font-semibold", STATUS_TONE[f.status])}>
                        {FORM_STATUS_LABEL[f.status][lang]}
                      </span>
                    </td>
                    <td className="py-3 text-right"><span className="tnum">{f.views > 0 ? formatCompact(f.views) : "—"}</span></td>
                    <td className="py-3 text-right"><span className="tnum">{f.views > 0 ? formatRate(conv) : "—"}</span></td>
                    <td className="py-3 text-right"><span className="tnum font-medium">{f.submissions > 0 ? formatCompact(f.submissions) : "—"}</span></td>
                    <td className="py-3 text-[13px] text-muted-foreground">{formatDate(f.updatedAt)}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => setPreviewing(f)} aria-label={lang === "tr" ? "Önizle" : "Preview"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setEditing(f)} aria-label={lang === "tr" ? "Düzenle" : "Edit"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => duplicateForm(f.id)} aria-label={lang === "tr" ? "Kopyala" : "Duplicate"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => updateForm(f.id, { status: f.status === "active" ? "paused" : "active" })}
                          aria-label={lang === "tr" ? "Aktif/Pasif" : "Toggle active"}
                          className={cn("grid h-7 w-7 place-items-center rounded-md transition-colors hover:bg-muted", f.status === "active" ? "text-success" : "text-muted-foreground hover:text-foreground")}
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                        <button onClick={() => setDeleting(f)} aria-label={lang === "tr" ? "Sil" : "Delete"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-sm text-muted-foreground">
                    {forms.length === 0
                      ? (lang === "tr" ? "Henüz form yok. İlk formunu oluştur." : "No forms yet. Create your first one.")
                      : (lang === "tr" ? "Bu filtreyle form yok." : "No forms match this filter.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(creating || editing) && (
        <FormEditorModal
          form={editing}
          audiences={audiences}
          lang={lang}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}
      {previewing && <FormPreviewModal form={previewing} lang={lang} onClose={() => setPreviewing(null)} />}
      {deleting && (
        <DeleteConfirmModal
          name={deleting.name}
          lang={lang}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            deleteForm(deleting.id);
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}

function FormEditorModal({
  form,
  audiences,
  lang,
  onClose,
}: {
  form: EngageForm | null;
  audiences: { id: string; label: string }[];
  lang: "tr" | "en";
  onClose: () => void;
}) {
  const { addForm, updateForm } = useStore();
  const [name, setName] = useState(form?.name ?? "");
  const [type, setType] = useState<FormType>(form?.type ?? "popup");
  const [status, setStatus] = useState<FormStatus>(form?.status ?? "draft");
  const [title, setTitle] = useState(form?.title ?? "");
  const [description, setDescription] = useState(form?.description ?? "");
  const [ctaText, setCtaText] = useState(form?.ctaText ?? (lang === "tr" ? "Katıl" : "Join"));
  const [collectEmail, setCollectEmail] = useState(form?.collectEmail ?? true);
  const [collectPhone, setCollectPhone] = useState(form?.collectPhone ?? false);
  const [consentRequired, setConsentRequired] = useState(form?.consentRequired ?? true);
  const [targetSegmentId, setTargetSegmentId] = useState(form?.targetSegmentId ?? audiences[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function submit() {
    if (!name.trim()) return setError(lang === "tr" ? "Form adı gerekli." : "Form name is required.");
    if (!title.trim()) return setError(lang === "tr" ? "Başlık gerekli." : "Title is required.");
    if (!collectEmail && !collectPhone) return setError(lang === "tr" ? "En az bir alan (e-posta veya telefon) açık olmalı." : "At least one field (email or phone) must be enabled.");
    setError(null);
    const payload = { name: name.trim(), type, status, title: title.trim(), description: description.trim(), ctaText: ctaText.trim(), collectEmail, collectPhone, consentRequired, targetSegmentId };
    if (form) updateForm(form.id, payload);
    else addForm(payload);
    setSaved(true);
    setTimeout(onClose, 700);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[16px] font-bold tracking-tight">
            {form ? (lang === "tr" ? "Formu düzenle" : "Edit form") : (lang === "tr" ? "Yeni form" : "New form")}
          </h2>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 space-y-3.5">
          <ModalField label={lang === "tr" ? "Form adı" : "Form name"}>
            <input value={name} onChange={(e) => setName(e.target.value)} className={modalInputCls} />
          </ModalField>
          <div className="grid grid-cols-2 gap-3">
            <ModalField label={lang === "tr" ? "Tip" : "Type"}>
              <select value={type} onChange={(e) => setType(e.target.value as FormType)} className={modalInputCls}>
                {(Object.keys(FORM_TYPE_LABEL) as FormType[]).map((t) => (
                  <option key={t} value={t}>{FORM_TYPE_LABEL[t][lang]}</option>
                ))}
              </select>
            </ModalField>
            <ModalField label={lang === "tr" ? "Durum" : "Status"}>
              <select value={status} onChange={(e) => setStatus(e.target.value as FormStatus)} className={modalInputCls}>
                {(Object.keys(FORM_STATUS_LABEL) as FormStatus[]).map((s) => (
                  <option key={s} value={s}>{FORM_STATUS_LABEL[s][lang]}</option>
                ))}
              </select>
            </ModalField>
          </div>
          <ModalField label={lang === "tr" ? "Başlık" : "Title"}>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={modalInputCls} />
          </ModalField>
          <ModalField label={lang === "tr" ? "Açıklama" : "Description"}>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={cn(modalInputCls, "h-auto resize-none py-2")} />
          </ModalField>
          <ModalField label={lang === "tr" ? "CTA metni" : "CTA text"}>
            <input value={ctaText} onChange={(e) => setCtaText(e.target.value)} className={modalInputCls} />
          </ModalField>
          <ModalField label={lang === "tr" ? "Hedef segment" : "Target segment"}>
            <select value={targetSegmentId} onChange={(e) => setTargetSegmentId(e.target.value)} className={modalInputCls}>
              {audiences.map((a) => (
                <option key={a.id} value={a.id}>{a.label}</option>
              ))}
            </select>
          </ModalField>
          <div className="grid grid-cols-3 gap-2 text-[12.5px]">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={collectEmail} onChange={(e) => setCollectEmail(e.target.checked)} /> {lang === "tr" ? "E-posta" : "Email"}</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={collectPhone} onChange={(e) => setCollectPhone(e.target.checked)} /> {lang === "tr" ? "Telefon" : "Phone"}</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={consentRequired} onChange={(e) => setConsentRequired(e.target.checked)} /> {lang === "tr" ? "İzin onayı" : "Consent"}</label>
          </div>
          {error && <p className="text-[12.5px] font-medium text-destructive">{error}</p>}
          {saved && <p className="text-[12.5px] font-medium text-success">{lang === "tr" ? "Form kaydedildi." : "Form saved."}</p>}
        </div>
        <button onClick={submit} className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-[13px] font-semibold text-primary-foreground transition-opacity hover:opacity-90">
          {lang === "tr" ? "Kaydet" : "Save"}
        </button>
      </div>
    </div>
  );
}

function FormPreviewModal({ form, lang, onClose }: { form: EngageForm; lang: "tr" | "en"; onClose: () => void }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-[15px] font-bold tracking-tight">{lang === "tr" ? "Önizleme" : "Preview"}</h2>
          <div className="flex items-center gap-1 rounded-lg border border-border bg-muted/30 p-0.5">
            <button onClick={() => setDevice("desktop")} className={cn("grid h-7 w-7 place-items-center rounded-md", device === "desktop" ? "bg-card shadow-sm" : "text-muted-foreground")}>
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => setDevice("mobile")} className={cn("grid h-7 w-7 place-items-center rounded-md", device === "mobile" ? "bg-card shadow-sm" : "text-muted-foreground")}>
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>
          <button onClick={onClose} aria-label={lang === "tr" ? "Kapat" : "Close"} className="ml-2 grid h-7 w-7 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className={cn("mt-4 flex justify-center rounded-xl bg-muted/30 p-6", device === "mobile" && "px-14")}>
          <div className={cn("rounded-2xl border border-border bg-card p-5 text-center shadow-pop", device === "desktop" ? "w-full max-w-xs" : "w-full")}>
            <p className="font-display text-[16px] font-bold tracking-tight">{form.title}</p>
            <p className="mt-1.5 text-[12.5px] text-muted-foreground">{form.description}</p>
            <div className="mt-4 space-y-2">
              {form.collectEmail && <div className="h-9 rounded-lg border border-input bg-muted/30 px-3 text-left text-[12px] leading-9 text-muted-foreground/70">{lang === "tr" ? "E-posta adresi" : "Email address"}</div>}
              {form.collectPhone && <div className="h-9 rounded-lg border border-input bg-muted/30 px-3 text-left text-[12px] leading-9 text-muted-foreground/70">{lang === "tr" ? "Telefon" : "Phone"}</div>}
            </div>
            {form.consentRequired && (
              <label className="mt-3 flex items-start gap-1.5 text-left text-[10.5px] text-muted-foreground">
                <input type="checkbox" disabled className="mt-0.5" />
                {lang === "tr" ? "Pazarlama iletişimi almayı kabul ediyorum." : "I agree to receive marketing communications."}
              </label>
            )}
            <button disabled className="mt-4 w-full rounded-lg bg-primary py-2 text-[12.5px] font-semibold text-primary-foreground opacity-90">
              {form.ctaText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ name, lang, onCancel, onConfirm }: { name: string; lang: "tr" | "en"; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onCancel}>
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-pop" onClick={(e) => e.stopPropagation()}>
        <h2 className="font-display text-[15px] font-bold tracking-tight">{lang === "tr" ? "Formu sil" : "Delete form"}</h2>
        <p className="mt-2 text-[13px] text-muted-foreground">
          {lang === "tr" ? `"${name}" formunu silmek istediğine emin misin? Bu işlem geri alınamaz.` : `Delete "${name}"? This can't be undone.`}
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
