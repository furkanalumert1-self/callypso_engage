/**
 * Demo data — what makes the kit feel alive with zero API keys. Labels are
 * bilingual ({ tr, en }); the dashboard resolves them to the active language.
 * Proper nouns and free text (campaign names, emails) stay as-is. Replace with
 * real queries once setup wires your integrations (email/SMS provider,
 * Supabase, e-commerce store).
 */
import type { L } from "@/lib/i18n/config";

/* ── Top stat row (channel-filterable: all / email / sms) ──────────────────── */
export interface DStat {
  key: string;
  label: L;
  value: string;
  delta: number;
  hint: L;
  color: string;
}

export const channelStats: Record<"all" | "email" | "sms" | "whatsapp", DStat[]> = {
  all: [
    { key: "customers", label: { tr: "Müşteriler", en: "Customers" }, value: "48.920", delta: 4.8, hint: { tr: "geçen aya göre", en: "vs last month" }, color: "var(--color-chip-open)" },
    { key: "repeat", label: { tr: "Tekrar satın alma", en: "Repeat purchase" }, value: "18.4%", delta: 2.6, hint: { tr: "son 90 gün", en: "last 90 days" }, color: "var(--color-chip-click)" },
    { key: "ltv", label: { tr: "Ort. LTV", en: "Avg LTV" }, value: "₺286", delta: 5.1, hint: { tr: "tüm müşteriler", en: "all customers" }, color: "var(--color-chip-bounce)" },
    { key: "rev", label: { tr: "Otomasyon geliri", en: "Automation revenue" }, value: "₺38.140", delta: 12.4, hint: { tr: "bu ay", en: "this month" }, color: "var(--color-chip-revenue)" },
  ],
  email: [
    { key: "sent", label: { tr: "E-posta gönderildi", en: "Emails sent" }, value: "89.570", delta: 6.2, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-open)" },
    { key: "open", label: { tr: "Açılma oranı", en: "Open rate" }, value: "42.6%", delta: 2.1, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-click)" },
    { key: "click", label: { tr: "Tıklama oranı", en: "Click rate" }, value: "6.9%", delta: 0.8, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-bounce)" },
    { key: "rev", label: { tr: "E-postadan gelir", en: "Revenue from email" }, value: "₺29.830", delta: 11.1, hint: { tr: "bu ay", en: "this month" }, color: "var(--color-chip-revenue)" },
  ],
  sms: [
    { key: "sent", label: { tr: "SMS gönderildi", en: "SMS sent" }, value: "12.640", delta: 9.4, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-open)" },
    { key: "delivered", label: { tr: "Teslim oranı", en: "Delivery rate" }, value: "97.8%", delta: 0.6, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-deliver)" },
    { key: "click", label: { tr: "Tıklama oranı", en: "Click rate" }, value: "11.3%", delta: 1.9, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-bounce)" },
    { key: "rev", label: { tr: "SMS'ten gelir", en: "Revenue from SMS" }, value: "₺8.310", delta: 16.7, hint: { tr: "bu ay", en: "this month" }, color: "var(--color-chip-revenue)" },
  ],
  whatsapp: [
    { key: "sent", label: { tr: "WhatsApp gönderildi", en: "WhatsApp sent" }, value: "7.420", delta: 21.3, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-success)" },
    { key: "read", label: { tr: "Okunma oranı", en: "Read rate" }, value: "88.2%", delta: 1.4, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-open)" },
    { key: "click", label: { tr: "Tıklama oranı", en: "Click rate" }, value: "19.6%", delta: 3.2, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-bounce)" },
    { key: "rev", label: { tr: "WhatsApp'tan gelir", en: "Revenue from WhatsApp" }, value: "₺11.960", delta: 24.5, hint: { tr: "bu ay", en: "this month" }, color: "var(--color-chip-revenue)" },
  ],
};
/** Back-compat alias — the "all channels" stat row. */
export const stats: DStat[] = channelStats.all;

/* ── Campaigns list (rows open the detail drawer) ──────────────────────────── */
export type CampaignType = "campaign" | "automation";
export type CampaignStatus = "sent" | "scheduled" | "draft" | "sending";
export type Channel = "email" | "sms" | "whatsapp";
export type TemplateCategory = "marketing" | "utility" | "authentication";

export interface Campaign {
  id: string;
  name: string;
  channel: Channel;
  subject: string;
  type: CampaignType;
  audience: L;
  sent: number;
  openRate: number;
  clickRate: number;
  revenue: number;
  status: CampaignStatus;
  date: string;
  /** Funnel counts for the drawer. */
  delivered: number;
  opened: number;
  clicked: number;
  /** Link click heatmap for the drawer (label + click count). */
  links: { label: string; clicks: number }[];
  /** Email preview blocks for the drawer (channel: "email" only). */
  preview: { kind: "logo" | "hero" | "text" | "button" | "products" | "footer"; text?: string }[];
  /** SMS-only fields. */
  message?: string;
  senderId?: string;
  consentEligible?: number;
  /** WhatsApp-only fields. Reuses `message` for the template body. */
  templateId?: string;
  templateCategory?: TemplateCategory;
  mediaUrl?: string;
}

/* ── WhatsApp template library ───────────────────────────────────────────────
   The WhatsApp Business Platform requires pre-approved templates for any
   business-initiated message sent outside a customer's 24h session window.
   Free-form text only works inside that window. Demo-only approval states —
   real approval happens on the provider/Meta side once connected. */
export type TemplateStatus = "approved" | "pending" | "rejected";

export interface WhatsappTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  status: TemplateStatus;
  body: string;
  updatedAt: string;
  usableInAutomation?: boolean;
  /** Archived templates are hidden from the default library/"Kullan" flow but not deleted. */
  archived?: boolean;
}

export const whatsappTemplates: WhatsappTemplate[] = [
  { id: "wt1", name: "cart_reminder_tr", category: "marketing", status: "approved", body: "Merhaba {{1}}, sepetinde {{2}} seni bekliyor! Siparişini tamamla: {{3}}", updatedAt: "2026-08-16", usableInAutomation: true },
  { id: "wt2", name: "order_confirmed_tr", category: "utility", status: "approved", body: "Siparişin alındı 🎉 #{{1}} numaralı siparişin hazırlanıyor. Kargoya verildiğinde haber vereceğiz.", updatedAt: "2026-08-11" },
  { id: "wt3", name: "order_shipped_tr", category: "utility", status: "approved", body: "Siparişin kargoya verildi 📦 Takip için: {{1}}", updatedAt: "2026-08-11", usableInAutomation: true },
  { id: "wt4", name: "vip_early_access_tr", category: "marketing", status: "approved", body: "Sen VIP'sin 💜 Yeni koleksiyona 24 saat erken erişimin var: {{1}}", updatedAt: "2026-08-24" },
  { id: "wt5", name: "otp_login_tr", category: "authentication", status: "approved", body: "Doğrulama kodun: {{1}}. Kimseyle paylaşma.", updatedAt: "2026-07-28" },
  { id: "wt6", name: "winback_15off_tr", category: "marketing", status: "pending", body: "Seni özledik 💜 Geri dönüşe özel %15 indirim: {{1}}", updatedAt: "2026-09-03" },
];

/* ── Email template library ──────────────────────────────────────────────── */
export type EmailBlock = { kind: "logo" | "hero" | "text" | "button" | "products" | "footer"; text?: string };
export type TemplateLibraryCategory = "Hoş Geldin" | "Sepet" | "Win-back" | "Satış" | "VIP" | "Bilgilendirme" | "Satın Alma Sonrası" | "Ürün Lansmanı" | "Yeniden Sipariş";

export interface EmailTemplate {
  id: string;
  name: string;
  category: TemplateLibraryCategory;
  updatedAt: string;
  subject: string;
  previewText: string;
  blocks: EmailBlock[];
  /** Usable as a step inside an automation flow, not just a one-off campaign. */
  usableInAutomation?: boolean;
  /** Archived templates are hidden from the default library/"Kullan" flow but not deleted. */
  archived?: boolean;
}

export const emailTemplates: EmailTemplate[] = [
  {
    id: "et1",
    name: "Hoş Geldin İndirimi",
    category: "Hoş Geldin",
    updatedAt: "2026-08-20",
    subject: "Aramıza hoş geldin {{ad}} 👋",
    previewText: "İlk siparişine özel indirim hediyemiz.",
    usableInAutomation: true,
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "Hoş geldin {{ad}} 👋" },
      { kind: "text", text: "Burada olduğun için mutluyuz. Teşekkür olarak ilk siparişine özel {{indirim_kodu}} kodunu hazırladık." },
      { kind: "button", text: "{{indirim_kodu}} kodunu kullan" },
      { kind: "footer" },
    ],
  },
  {
    id: "et2",
    name: "Sepetini Unutma",
    category: "Sepet",
    updatedAt: "2026-08-14",
    subject: "{{ad}}, bir şey unuttun galiba…",
    previewText: "{{urun_adi}} seni bekliyor, tükenmeden tamamla.",
    usableInAutomation: true,
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "Hâlâ düşünüyor musun?" },
      { kind: "text", text: "Merhaba {{ad}}, sepetindeki {{urun_adi}} seni bekliyor. Tükenmeden siparişini tamamla." },
      { kind: "button", text: "Sepete dön" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "et3",
    name: "Yeni Sezon",
    category: "Satış",
    updatedAt: "2026-07-30",
    subject: "⚡ Sınırlı süre: %25 indirim",
    previewText: "48 saat boyunca geçerli, kod gerekmez.",
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "%25 İNDİRİM — 48 SAAT" },
      { kind: "text", text: "Sezonun en büyük indirimi. Kod gerekmez, indirim ödemede otomatik uygulanır." },
      { kind: "button", text: "Şimdi alışveriş yap" },
      { kind: "footer" },
    ],
  },
  {
    id: "et4",
    name: "Seni Özledik",
    category: "Win-back",
    updatedAt: "2026-08-02",
    subject: "Seni özledik 💜",
    previewText: "Geri dönüşe özel %15 indirim hazırladık.",
    usableInAutomation: true,
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "Seni özledik 💜" },
      { kind: "text", text: "Uzun zaman oldu. Geri dönüşünü kutlamak için %15 indirim hazırladık — koşulsuz." },
      { kind: "button", text: "Geri dön" },
      { kind: "footer" },
    ],
  },
  {
    id: "et5",
    name: "VIP Müşteri",
    category: "VIP",
    updatedAt: "2026-08-25",
    subject: "Sen VIP'sin 💜",
    previewText: "Yeni koleksiyona 24 saat erken erişimin var.",
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "VIP erken erişim" },
      { kind: "text", text: "VIP olduğun için teşekkürler. Yeni koleksiyona 24 saat önce sen eriş." },
      { kind: "button", text: "Koleksiyonu keşfet" },
      { kind: "footer" },
    ],
  },
  {
    id: "et6",
    name: "Sipariş Sonrası Teşekkür",
    category: "Satın Alma Sonrası",
    updatedAt: "2026-08-05",
    subject: "Siparişin için teşekkürler 🎉",
    previewText: "Siparişin hazırlanıyor, kısa süre içinde kargoda.",
    usableInAutomation: true,
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "Teşekkürler!" },
      { kind: "text", text: "Siparişin alındı ve hazırlanıyor. Kargoya verildiğinde sana haber vereceğiz." },
      { kind: "button", text: "Siparişimi takip et" },
      { kind: "footer" },
    ],
  },
  {
    id: "et7",
    name: "Ürün Tanıtımı",
    category: "Ürün Lansmanı",
    updatedAt: "2026-09-01",
    subject: "Yeni: {{urun_adi}} çıktı 🎉",
    previewText: "Merakla beklenen {{urun_adi}} artık mağazada.",
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "{{urun_adi}} ile tanış" },
      { kind: "text", text: "Merhaba {{ad}}, en çok beklenen ürünümüz {{urun_adi}} artık mağazamızda. Stoklar sınırlı, kaçırma." },
      { kind: "button", text: "{{urun_adi}} ürününü incele" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "et8",
    name: "Yeniden Sipariş Hatırlatması",
    category: "Yeniden Sipariş",
    updatedAt: "2026-08-29",
    subject: "{{ad}}, {{urun_adi}} tükenmek üzere mi?",
    previewText: "Favorini kaçırma, tek tıkla yeniden sipariş ver.",
    usableInAutomation: true,
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "Yeniden sipariş zamanı" },
      { kind: "text", text: "Merhaba {{ad}}, genelde bu dönemde {{urun_adi}} yeniliyorsun. Elin boşta kalmasın diye {{indirim_kodu}} kodunu hazırladık." },
      { kind: "button", text: "Yeniden sipariş ver" },
      { kind: "footer" },
    ],
  },
];

/* ── SMS template library ────────────────────────────────────────────────── */
export interface SmsTemplate {
  id: string;
  name: string;
  category: TemplateLibraryCategory;
  updatedAt: string;
  body: string;
  usableInAutomation?: boolean;
  /** Archived templates are hidden from the default library/"Kullan" flow but not deleted. */
  archived?: boolean;
}

export const smsTemplates: SmsTemplate[] = [
  {
    id: "st1",
    name: "Sepet Hatırlatma",
    category: "Sepet",
    updatedAt: "2026-08-18",
    body: "Merhaba {{ad}}, {{urun_adi}} sepetinde seni bekliyor. {{indirim_kodu}} koduyla tamamla: urbc.co/sepet",
    usableInAutomation: true,
  },
  {
    id: "st2",
    name: "Kargo Bilgilendirme",
    category: "Bilgilendirme",
    updatedAt: "2026-08-10",
    body: "Siparişin kargoya verildi 📦 Takip için: urbc.co/takip",
  },
  {
    id: "st3",
    name: "VIP İndirimi",
    category: "VIP",
    updatedAt: "2026-08-22",
    body: "Sen VIP'sin {{ad}} 💜 yeni koleksiyona herkesten 24 saat önce eriş: urbc.co/vip",
  },
  {
    id: "st4",
    name: "Win-back Mesajı",
    category: "Win-back",
    updatedAt: "2026-08-06",
    body: "Seni özledik {{ad}} 💜 geri dönüşe özel {{indirim_kodu}} kodu: urbc.co/geri-don",
    usableInAutomation: true,
  },
];

export const campaigns: Campaign[] = [
  {
    id: "c1",
    name: "Haziran Bülteni",
    channel: "email",
    subject: "☀️ Yaz seçkimiz burada — içeride 6 seçim",
    type: "campaign",
    audience: { tr: "Tüm müşteriler", en: "All customers" },
    sent: 47210,
    openRate: 46.2,
    clickRate: 8.4,
    revenue: 14820,
    status: "sent",
    date: "2026-06-11T09:00:00Z",
    delivered: 46740,
    opened: 21594,
    clicked: 3926,
    links: [
      { label: "Ana CTA — Seçkiyi incele", clicks: 1840 },
      { label: "Ürün: Keten çanta", clicks: 902 },
      { label: "Ürün: Güneş şapkası", clicks: 611 },
      { label: "Alt bilgi — Tümünü gör", clicks: 573 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "Yaz Seçkisi" },
      { kind: "text", text: "Bu sezon elimizden düşürmediğimiz altı parça. Hafif, kullanışlı ve kargoya hazır." },
      { kind: "button", text: "Seçkiyi incele" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "c2",
    name: "Hoş Geldin Serisi — E-posta 1",
    channel: "email",
    subject: "Aramıza hoş geldin 👋 %10 indirim hediyemiz",
    type: "automation",
    audience: { tr: "İlk kez alıcılar", en: "First-time buyers" },
    sent: 3120,
    openRate: 68.9,
    clickRate: 24.1,
    revenue: 6240,
    status: "sending",
    date: "2026-06-13T00:00:00Z",
    delivered: 3104,
    opened: 2139,
    clicked: 748,
    links: [
      { label: "%10 indirimi kullan", clicks: 612 },
      { label: "Hikayemiz", clicks: 188 },
      { label: "Çok satanlar", clicks: 144 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "Hoş geldin 👋" },
      { kind: "text", text: "Burada olduğun için çok mutluyuz. Teşekkür olarak ilk siparişine %10 indirim hazırladık." },
      { kind: "button", text: "%10 indirimi kullan" },
      { kind: "footer" },
    ],
  },
  {
    id: "c3",
    name: "Sepetini Unutma",
    channel: "email",
    subject: "Bir şey unuttun galiba…",
    type: "automation",
    audience: { tr: "Terk edilmiş sepet", en: "Abandoned cart" },
    sent: 1840,
    openRate: 54.3,
    clickRate: 18.7,
    revenue: 9310,
    status: "sending",
    date: "2026-06-13T00:00:00Z",
    delivered: 1829,
    opened: 993,
    clicked: 342,
    links: [
      { label: "Sepete dön", clicks: 281 },
      { label: "Ürünü gör", clicks: 119 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "Hâlâ düşünüyor musun?" },
      { kind: "text", text: "Sepetin seni bekliyor. Tükenmeden siparişini tamamla." },
      { kind: "button", text: "Sepete dön" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "c4",
    name: "Hafta Sonu Fırsatı",
    channel: "email",
    subject: "⚡ Sadece 48 saat: her şeyde %25 indirim",
    type: "campaign",
    audience: { tr: "Yüksek LTV", en: "High LTV" },
    sent: 28400,
    openRate: 51.8,
    clickRate: 11.2,
    revenue: 22140,
    status: "sent",
    date: "2026-06-07T14:00:00Z",
    delivered: 28110,
    opened: 14561,
    clicked: 3149,
    links: [
      { label: "İndirimi keşfet", clicks: 1980 },
      { label: "Yeni gelenler", clicks: 712 },
      { label: "Alt bilgi — Abonelikten çık", clicks: 41 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "%25 İNDİRİM — 48 SAAT" },
      { kind: "text", text: "Sezonun en büyük indirimi. Kod gerekmez, indirim ödemede otomatik uygulanır." },
      { kind: "button", text: "İndirimi keşfet" },
      { kind: "footer" },
    ],
  },
  {
    id: "c5",
    name: "Sonbahar Koleksiyonu",
    channel: "email",
    subject: "Saha Çantası ile tanış 🎒 uzun ömürlü tasarım",
    type: "campaign",
    audience: { tr: "VIP segment", en: "VIP segment" },
    sent: 9120,
    openRate: 58.4,
    clickRate: 14.9,
    revenue: 17600,
    status: "sent",
    date: "2026-06-03T10:00:00Z",
    delivered: 9061,
    opened: 5292,
    clicked: 1349,
    links: [
      { label: "Saha Çantası'nı incele", clicks: 884 },
      { label: "Hikayeyi oku", clicks: 301 },
      { label: "Yorumlar", clicks: 164 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "Saha Çantası" },
      { kind: "text", text: "Mumlu kanvas, pirinç aksam, ömür boyu garanti. Gittiğin her yer için tasarlandı." },
      { kind: "button", text: "Şimdi incele" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "c6",
    name: "Temmuz Bülteni",
    channel: "email",
    subject: "Yılın ilk yarısının favorileri + sırada ne var",
    type: "campaign",
    audience: { tr: "Tüm müşteriler", en: "All customers" },
    sent: 0,
    openRate: 0,
    clickRate: 0,
    revenue: 0,
    status: "scheduled",
    date: "2026-07-01T09:00:00Z",
    delivered: 0,
    opened: 0,
    clicked: 0,
    links: [],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "Yılın ilk yarısının favorileri" },
      { kind: "text", text: "Beğendiğin her şeyin özeti — ve yaklaşan yeniliklerden küçük bir ipucu." },
      { kind: "button", text: "Seçkiyi oku" },
      { kind: "footer" },
    ],
  },
  {
    id: "c7",
    name: "Seni Özledik",
    channel: "email",
    subject: "Seni özledik 💜 geri dönüşe özel %15 indirim",
    type: "automation",
    audience: { tr: "Pasif müşteriler", en: "Inactive customers" },
    sent: 0,
    openRate: 0,
    clickRate: 0,
    revenue: 0,
    status: "draft",
    date: "2026-06-10T00:00:00Z",
    delivered: 0,
    opened: 0,
    clicked: 0,
    links: [],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "Seni özledik 💜" },
      { kind: "text", text: "Uzun zaman oldu. Geri dönüşünü kutlamak için %15 indirim hazırladık — koşulsuz." },
      { kind: "button", text: "Geri dön" },
      { kind: "footer" },
    ],
  },
  /* ── SMS campaigns ─────────────────────────────────────────────────────── */
  {
    id: "s1",
    name: "Hafta Sonu Fırsatı — SMS",
    channel: "sms",
    subject: "",
    message: "⚡ Sadece 48 saat: UrbanCase'te her şeyde %25 indirim. Hemen alışveriş yap: urbc.co/indirim (Çıkmak için DUR yaz)",
    senderId: "URBANCASE",
    type: "campaign",
    audience: { tr: "Yüksek LTV", en: "High LTV" },
    sent: 6210,
    openRate: 0,
    clickRate: 14.6,
    revenue: 5920,
    status: "sent",
    date: "2026-06-07T15:00:00Z",
    delivered: 6082,
    opened: 0,
    clicked: 907,
    consentEligible: 6210,
    links: [{ label: "urbc.co/indirim", clicks: 907 }],
    preview: [],
  },
  {
    id: "s2",
    name: "Sepetini Unutma — SMS",
    channel: "sms",
    subject: "",
    message: "Hâlâ düşünüyor musun? Sepetin seni bekliyor — siparişini tamamla: urbc.co/sepet",
    senderId: "URBANCASE",
    type: "automation",
    audience: { tr: "Terk edilmiş sepet", en: "Abandoned cart" },
    sent: 940,
    openRate: 0,
    clickRate: 21.3,
    revenue: 3840,
    status: "sending",
    date: "2026-06-13T00:00:00Z",
    delivered: 921,
    opened: 0,
    clicked: 200,
    consentEligible: 940,
    links: [{ label: "urbc.co/sepet", clicks: 200 }],
    preview: [],
  },
  {
    id: "s3",
    name: "VIP Müşterilere Özel — SMS",
    channel: "sms",
    subject: "",
    message: "Sen VIP'sin 💜 yeni koleksiyona herkesten 24 saat önce eriş: urbc.co/vip",
    senderId: "URBANCASE",
    type: "campaign",
    audience: { tr: "VIP segment", en: "VIP segment" },
    sent: 0,
    openRate: 0,
    clickRate: 0,
    revenue: 0,
    status: "scheduled",
    date: "2026-07-02T08:00:00Z",
    delivered: 0,
    opened: 0,
    clicked: 0,
    consentEligible: 2890,
    links: [],
    preview: [],
  },
  /* ── WhatsApp campaigns ────────────────────────────────────────────────── */
  {
    id: "w1",
    name: "Sepetini Unutma — WhatsApp",
    channel: "whatsapp",
    subject: "",
    message: "Merhaba Ayşe, sepetinde Keten Çanta seni bekliyor! Siparişini tamamla: urbc.co/sepet",
    templateId: "wt1",
    templateCategory: "marketing",
    type: "automation",
    audience: { tr: "Terk edilmiş sepet", en: "Abandoned cart" },
    sent: 1180,
    openRate: 0,
    clickRate: 24.8,
    revenue: 6420,
    status: "sending",
    date: "2026-06-13T00:00:00Z",
    delivered: 1162,
    opened: 1025,
    clicked: 293,
    consentEligible: 1180,
    links: [{ label: "urbc.co/sepet", clicks: 293 }],
    preview: [],
  },
  {
    id: "w2",
    name: "Sipariş kargoda — bildirim",
    channel: "whatsapp",
    subject: "",
    message: "Siparişin kargoya verildi 📦 Takip için: urbc.co/takip/10482",
    templateId: "wt3",
    templateCategory: "utility",
    type: "automation",
    audience: { tr: "Tüm müşteriler", en: "All customers" },
    sent: 4120,
    openRate: 0,
    clickRate: 31.4,
    revenue: 0,
    status: "sent",
    date: "2026-06-12T11:00:00Z",
    delivered: 4098,
    opened: 3820,
    clicked: 1294,
    consentEligible: 4120,
    links: [{ label: "urbc.co/takip", clicks: 1294 }],
    preview: [],
  },
  {
    id: "w3",
    name: "VIP Müşterilere Özel — WhatsApp",
    channel: "whatsapp",
    subject: "",
    message: "Sen VIP'sin 💜 Yeni koleksiyona 24 saat erken erişimin var: urbc.co/vip",
    templateId: "wt4",
    templateCategory: "marketing",
    type: "campaign",
    audience: { tr: "VIP segment", en: "VIP segment" },
    sent: 0,
    openRate: 0,
    clickRate: 0,
    revenue: 0,
    status: "scheduled",
    date: "2026-07-02T09:00:00Z",
    delivered: 0,
    opened: 0,
    clicked: 0,
    consentEligible: 1980,
    links: [],
    preview: [],
  },
];

/* ── Automations panel (channel-agnostic flow steps + conversion) ──────────── */
export type FlowStepKind = "trigger" | "email" | "sms" | "whatsapp" | "wait" | "condition" | "purchase_check" | "consent_check";

export interface Automation {
  id: string;
  name: L;
  trigger: L;
  active: boolean;
  inFlow: number;
  conversion: number;
  revenue: number;
  steps: { label: L; kind: FlowStepKind; rate?: number }[];
}

export const automations: Automation[] = [
  {
    id: "a1",
    name: { tr: "Hoş geldin", en: "Welcome" },
    trigger: { tr: "İlk sipariş verilince", en: "On first order placed" },
    active: true,
    inFlow: 1284,
    conversion: 22.4,
    revenue: 18600,
    steps: [
      { label: { tr: "İlk sipariş", en: "First order" }, kind: "trigger" },
      { label: { tr: "Hoş geldin + %10", en: "Welcome + 10%" }, kind: "email", rate: 68.9 },
      { label: { tr: "2 gün bekle", en: "Wait 2 days" }, kind: "wait" },
      { label: { tr: "SMS onayı var mı?", en: "Has SMS consent?" }, kind: "consent_check" },
      { label: { tr: "Hikayemiz (SMS)", en: "Our story (SMS)" }, kind: "sms", rate: 31.2 },
    ],
  },
  {
    id: "a2",
    name: { tr: "Terk edilen sepet", en: "Abandoned Cart" },
    trigger: { tr: "Sepet 1 saat boşta kalınca", en: "Cart idle 1 hour" },
    active: true,
    inFlow: 612,
    conversion: 18.7,
    revenue: 24310,
    steps: [
      { label: { tr: "Sepet terk edildi", en: "Cart abandoned" }, kind: "trigger" },
      { label: { tr: "1 saat bekle", en: "Wait 1h" }, kind: "wait" },
      { label: { tr: "Hatırlatma e-postası", en: "Send Email" }, kind: "email", rate: 54.3 },
      { label: { tr: "24 saat bekle", en: "Wait 24h" }, kind: "wait" },
      { label: { tr: "Satın aldı mı?", en: "If no purchase" }, kind: "purchase_check" },
      { label: { tr: "WhatsApp onayı kontrolü", en: "Check WhatsApp consent" }, kind: "consent_check" },
      { label: { tr: "Hatırlatma (WhatsApp)", en: "Send WhatsApp" }, kind: "whatsapp", rate: 24.8 },
      { label: { tr: "SMS onayı kontrolü", en: "Check SMS consent" }, kind: "consent_check" },
      { label: { tr: "%10 teşvik (SMS)", en: "Send SMS" }, kind: "sms", rate: 21.3 },
    ],
  },
  {
    id: "a3",
    name: { tr: "Geri kazanım", en: "Win-back" },
    trigger: { tr: "180 gün etkileşim yok", en: "No activity 180 days" },
    active: true,
    inFlow: 340,
    conversion: 14.2,
    revenue: 4120,
    steps: [
      { label: { tr: "Pasif oldu", en: "Went inactive" }, kind: "trigger" },
      { label: { tr: "Seni özledik", en: "We miss you" }, kind: "email", rate: 31.2 },
      { label: { tr: "3 gün bekle", en: "Wait 3 days" }, kind: "wait" },
      { label: { tr: "Satın aldı mı?", en: "Purchased?" }, kind: "purchase_check" },
      { label: { tr: "%15 kupon (SMS)", en: "15% coupon (SMS)" }, kind: "sms", rate: 9.8 },
    ],
  },
  {
    id: "a4",
    name: { tr: "İkinci satın alma", en: "Second Purchase" },
    trigger: { tr: "İlk siparişten 14 gün sonra", en: "14 days after first order" },
    active: true,
    inFlow: 890,
    conversion: 26.1,
    revenue: 15840,
    steps: [
      { label: { tr: "14 gün geçti", en: "14 days elapsed" }, kind: "trigger" },
      { label: { tr: "Satın aldı mı?", en: "Purchased again?" }, kind: "purchase_check" },
      { label: { tr: "Çok satanlar", en: "Best sellers" }, kind: "email", rate: 44.6 },
      { label: { tr: "2 gün bekle", en: "Wait 2 days" }, kind: "wait" },
      { label: { tr: "Ürün önerisi (SMS)", en: "Product nudge (SMS)" }, kind: "sms", rate: 17.4 },
    ],
  },
  {
    id: "a5",
    name: { tr: "VIP", en: "VIP" },
    trigger: { tr: "VIP segmentine girince", en: "On entering VIP segment" },
    active: true,
    inFlow: 214,
    conversion: 34.8,
    revenue: 21900,
    steps: [
      { label: { tr: "VIP oldu", en: "Became VIP" }, kind: "trigger" },
      { label: { tr: "Teşekkür + erken erişim", en: "Thank-you + early access" }, kind: "email", rate: 61.0 },
      { label: { tr: "WhatsApp onayı var mı?", en: "Has WhatsApp consent?" }, kind: "consent_check" },
      { label: { tr: "VIP erken erişim (WhatsApp)", en: "VIP early access (WhatsApp)" }, kind: "whatsapp", rate: 33.7 },
      { label: { tr: "SMS onayı var mı?", en: "Has SMS consent?" }, kind: "consent_check" },
      { label: { tr: "VIP hattı (SMS)", en: "VIP line (SMS)" }, kind: "sms", rate: 28.4 },
    ],
  },
  {
    id: "a6",
    name: { tr: "Yeniden etkileşim", en: "Re-engagement" },
    trigger: { tr: "60 gün e-posta açılmadı", en: "No email opens in 60 days" },
    active: false,
    inFlow: 0,
    conversion: 11.6,
    revenue: 2680,
    steps: [
      { label: { tr: "Etkileşim düştü", en: "Engagement dropped" }, kind: "trigger" },
      { label: { tr: "Hâlâ orada mısın?", en: "Still there?" }, kind: "email", rate: 19.4 },
      { label: { tr: "5 gün bekle", en: "Wait 5 days" }, kind: "wait" },
      { label: { tr: "SMS onayı kontrolü", en: "Check SMS consent" }, kind: "consent_check" },
      { label: { tr: "Son hatırlatma (SMS)", en: "Last nudge (SMS)" }, kind: "sms", rate: 8.1 },
    ],
  },
];

/* ── Audience / segments panel ─────────────────────────────────────────────── */
export const audienceMeta = {
  total: 48920,
  growth30d: 4.8,
  engaged: 71.2,
  unsubRate: 0.18,
};

export interface AudienceList {
  id: string;
  name: L;
  count: number;
  growth: number;
  color: string;
}

export const lists: AudienceList[] = [
  { id: "l1", name: { tr: "Tüm müşteriler", en: "All customers" }, count: 31200, growth: 5.1, color: "var(--seg-1)" },
  { id: "l2", name: { tr: "İlk kez alıcı", en: "First-time buyers" }, count: 12480, growth: 6.4, color: "var(--seg-2)" },
  { id: "l3", name: { tr: "VIP", en: "VIP" }, count: 3140, growth: 2.2, color: "var(--seg-3)" },
  { id: "l4", name: { tr: "Açılış sayfası", en: "Landing page" }, count: 2100, growth: 9.8, color: "var(--seg-4)" },
];

/** The 7 V1 segments — behavior + purchase-driven, shared across Email & SMS. */
export interface Segment {
  id: string;
  name: L;
  rule: L;
  count: number;
}

export const segments: Segment[] = [
  { id: "seg-vip", name: { tr: "VIP", en: "VIP" }, rule: { tr: "Yaşam boyu değer top %5", en: "Lifetime value top 5%" }, count: 3140 },
  { id: "seg-high-ltv", name: { tr: "Yüksek LTV", en: "High LTV" }, rule: { tr: "Yaşam boyu değer > $250", en: "Lifetime value > $250" }, count: 4210 },
  { id: "seg-abandoned-cart", name: { tr: "Terk edilmiş sepet", en: "Abandoned Cart" }, rule: { tr: "24s içinde satın almadan sepet terk etti", en: "Abandoned cart, no purchase in 24h" }, count: 1840 },
  { id: "seg-churn-risk", name: { tr: "Churn riski", en: "Churn Risk" }, rule: { tr: "Ort. sipariş aralığının 2 katı geçti", en: "Past 2x their average order interval" }, count: 2960 },
  { id: "seg-inactive", name: { tr: "Pasif", en: "Inactive" }, rule: { tr: "180 gün etkileşim yok", en: "No activity in 180 days" }, count: 5440 },
  { id: "seg-repeat-due", name: { tr: "Tekrar alım zamanı", en: "Repeat Purchase Due" }, rule: { tr: "Son alımdan bu yana ort. döngü doldu", en: "Average repurchase cycle has elapsed" }, count: 3620 },
  { id: "seg-first-time", name: { tr: "İlk kez alıcı", en: "First-time Buyer" }, rule: { tr: "Tam olarak 1 sipariş", en: "Exactly 1 order" }, count: 9640 },
];

/* ── Forms panel (popup / embedded / landing page signup forms) ─────────────── */
export type FormType = "popup" | "embedded" | "landing";
export type FormStatus = "active" | "draft" | "paused";

export const FORM_TYPE_LABEL: Record<FormType, L> = {
  popup: { tr: "Popup", en: "Popup" },
  embedded: { tr: "Gömülü", en: "Embedded" },
  landing: { tr: "Açılış Sayfası", en: "Landing Page" },
};

export const FORM_STATUS_LABEL: Record<FormStatus, L> = {
  active: { tr: "Aktif", en: "Active" },
  draft: { tr: "Taslak", en: "Draft" },
  paused: { tr: "Durduruldu", en: "Paused" },
};

export interface EngageForm {
  id: string;
  name: string;
  type: FormType;
  status: FormStatus;
  title: string;
  description: string;
  ctaText: string;
  /** Shown on successful submission. */
  successMessage: string;
  collectEmail: boolean;
  collectPhone: boolean;
  /** Free-text note/request field — for contact & quote-request forms. */
  collectMessage: boolean;
  /** A required, non-marketing acknowledgment ("Aydınlatma metnini okudum") —
   * standard for any form collecting personal data, distinct from marketing
   * consent below. Always required when shown; never pre-checked. */
  requiresPrivacyAck: boolean;
  /** The marketing opt-in checkbox. Always optional and unchecked by default
   * when shown — submitting the form must never imply marketing consent on
   * its own. A pure contact/quote form sets this false: no such checkbox,
   * so there is nothing to conflate with the contact request. */
  showMarketingConsent: boolean;
  targetSegmentId: string;
  views: number;
  submissions: number;
  updatedAt: string;
}

export const forms: EngageForm[] = [
  {
    id: "f1",
    name: "İlk Siparişe %10",
    type: "popup",
    status: "active",
    title: "İlk siparişine %10 indirim",
    description: "E-posta adresini bırak, %10 indirim kodun hemen gelsin.",
    ctaText: "İndirimi al",
    successMessage: "İndirim kodun gönderildi! Gelen kutunu kontrol et — spam klasörünü de unutma.",
    collectEmail: true,
    collectPhone: false,
    collectMessage: false,
    requiresPrivacyAck: true,
    showMarketingConsent: true,
    targetSegmentId: "seg-first-time",
    views: 84200,
    submissions: 6120,
    updatedAt: "2026-08-28",
  },
  {
    id: "f2",
    name: "Bültene Katıl",
    type: "embedded",
    status: "active",
    title: "Bültenimize katıl",
    description: "Yeni koleksiyonlardan ve kampanyalardan ilk sen haberdar ol.",
    ctaText: "Katıl",
    successMessage: "Aramıza hoş geldin! Bültenimiz kısa süre içinde gelen kutunda olacak.",
    collectEmail: true,
    collectPhone: false,
    collectMessage: false,
    requiresPrivacyAck: true,
    showMarketingConsent: true,
    targetSegmentId: "l1",
    views: 51400,
    submissions: 3840,
    updatedAt: "2026-08-19",
  },
  {
    id: "f3",
    name: "İletişime Geç",
    type: "landing",
    status: "active",
    title: "Bize ulaş",
    description: "Sorunuz mu var, toplu sipariş için teklif mi istiyorsunuz? Formu doldurun, ekibimiz size dönsün.",
    ctaText: "Talebi gönder",
    successMessage: "Talebin bize ulaştı. Ekibimiz en kısa sürede seninle iletişime geçecek.",
    collectEmail: true,
    collectPhone: true,
    collectMessage: true,
    requiresPrivacyAck: true,
    showMarketingConsent: false,
    targetSegmentId: "l1",
    views: 6400,
    submissions: 212,
    updatedAt: "2026-09-04",
  },
  {
    id: "f4",
    name: "Sepet Hatırlatma İzni",
    type: "popup",
    status: "paused",
    title: "Sepetini SMS ile hatırlatalım mı?",
    description: "Telefon numaranı bırak, sepetini unuttuğunda sana haber verelim.",
    ctaText: "Numaramı bırak",
    successMessage: "Kaydettik! Sepetini unutursan sana SMS ile hatırlatacağız.",
    collectEmail: false,
    collectPhone: true,
    collectMessage: false,
    requiresPrivacyAck: true,
    showMarketingConsent: true,
    targetSegmentId: "seg-abandoned-cart",
    views: 18900,
    submissions: 940,
    updatedAt: "2026-07-22",
  },
];

/* ── Form submissions (public /f/[id] route writes here) ────────────────────── */
export interface FormSubmission {
  id: string;
  formId: string;
  email: string;
  phone: string;
  message: string;
  marketingConsent: boolean;
  consentSource: string; // e.g. "form:f1"
  consentChannel: "email" | "sms" | "none";
  at: string;
}

export const formSubmissions: FormSubmission[] = [];

/* ── Subscriber growth over time (area chart) ──────────────────────────────── */
export const growth: { label: string; value: number }[] = [
  { label: "Jan", value: 38200 },
  { label: "Feb", value: 40100 },
  { label: "Mar", value: 41800 },
  { label: "Apr", value: 43900 },
  { label: "May", value: 46600 },
  { label: "Jun", value: 48920 },
];

export const growthMeta = {
  title: { tr: "Müşteri büyümesi", en: "Customer growth" } as L,
  subtitle: { tr: "Son 6 ay", en: "Last 6 months" } as L,
  delta: "+28%",
};

/* ── Deliverability panel ──────────────────────────────────────────────────── */
export const deliverability = {
  score: 98.7,
  inbox: 96.4,
  spam: 0.6,
  bounce: 0.4,
  domain: "urbancase.com",
  emailDeliveryRate: 97.9,
  smsDeliveryRate: 98.4,
  checks: [
    {
      key: "spf",
      label: { tr: "SPF kaydı", en: "SPF record" } as L,
      ok: true,
      status: { tr: "Doğrulandı", en: "Verified" } as L,
      detail: { tr: "Gönderen sunucular urbancase.com adına yetkilendirildi.", en: "Sending servers are authorized for urbancase.com." } as L,
      lastChecked: "2026-09-06T08:00:00Z",
    },
    {
      key: "dkim",
      label: { tr: "DKIM imzası", en: "DKIM signing" } as L,
      ok: true,
      status: { tr: "Doğrulandı", en: "Verified" } as L,
      detail: { tr: "Giden e-postalar DKIM anahtarıyla imzalanıyor.", en: "Outgoing email is signed with the DKIM key." } as L,
      lastChecked: "2026-09-06T08:00:00Z",
    },
    {
      key: "dmarc",
      label: { tr: "DMARC politikası", en: "DMARC policy" } as L,
      ok: true,
      status: { tr: "Doğrulandı", en: "Verified" } as L,
      detail: { tr: "Politika: quarantine, %100 uygulanıyor.", en: "Policy: quarantine, applied at 100%." } as L,
      lastChecked: "2026-09-06T08:00:00Z",
    },
    {
      key: "warmup",
      label: { tr: "IP ısınması", en: "IP warm-up" } as L,
      ok: false,
      status: { tr: "Uyarı", en: "Warning" } as L,
      detail: { tr: "Yeni gönderim IP'si ısınma aşamasında — hacmi kademeli artırın.", en: "The new sending IP is still warming up — ramp volume gradually." } as L,
      lastChecked: "2026-09-06T08:00:00Z",
    },
  ],
};

export interface ProviderStat {
  provider: string;
  channel: "email" | "sms";
  sent: number;
  delivered: number;
  inbox: number;
  spam: number;
  bounce: number;
}

export const providerStats: ProviderStat[] = [
  { provider: "Gmail", channel: "email", sent: 41200, delivered: 40680, inbox: 39120, spam: 320, bounce: 200 },
  { provider: "Outlook", channel: "email", sent: 18900, delivered: 18410, inbox: 17640, spam: 210, bounce: 280 },
  { provider: "Yahoo", channel: "email", sent: 6200, delivered: 5980, inbox: 5710, spam: 140, bounce: 80 },
  { provider: "Diğer", channel: "email", sent: 4210, delivered: 4090, inbox: 3920, spam: 60, bounce: 60 },
  { provider: "Turkcell", channel: "sms", sent: 5480, delivered: 5390, inbox: 5390, spam: 0, bounce: 90 },
  { provider: "Vodafone", channel: "sms", sent: 4120, delivered: 4048, inbox: 4048, spam: 0, bounce: 72 },
  { provider: "Türk Telekom", channel: "sms", sent: 3040, delivered: 2984, inbox: 2984, spam: 0, bounce: 56 },
];

export type DeliveryStatus = "delivered" | "opened" | "clicked" | "bounced" | "failed" | "spam";

export const DELIVERY_STATUS_LABEL: Record<DeliveryStatus, L> = {
  delivered: { tr: "Teslim Edildi", en: "Delivered" },
  opened: { tr: "Açıldı", en: "Opened" },
  clicked: { tr: "Tıklandı", en: "Clicked" },
  bounced: { tr: "Geri Döndü", en: "Bounced" },
  failed: { tr: "Başarısız", en: "Failed" },
  spam: { tr: "Spam", en: "Spam" },
};

export interface DeliveryLog {
  id: string;
  recipient: string;
  customerName: string;
  channel: Channel;
  campaign: string;
  status: DeliveryStatus;
  provider: string;
  messageId: string;
  sentAt: string;
  deliveredAt: string | null;
  openedAt: string | null;
  clickedAt: string | null;
  errorReason: L | null;
}

export const deliveryLogs: DeliveryLog[] = [
  { id: "dl1", recipient: "ayse.yilmaz@gmail.com", customerName: "Ayşe Yılmaz", channel: "email", campaign: "Haziran Bülteni", status: "clicked", provider: "Gmail", messageId: "msg_9f2a1c", sentAt: "2026-06-11T09:00:04Z", deliveredAt: "2026-06-11T09:00:11Z", openedAt: "2026-06-11T09:32:00Z", clickedAt: "2026-06-11T09:32:40Z", errorReason: null },
  { id: "dl2", recipient: "mehmet.kaya@gmail.com", customerName: "Mehmet Kaya", channel: "email", campaign: "Haziran Bülteni", status: "opened", provider: "Gmail", messageId: "msg_7b3d2e", sentAt: "2026-06-11T09:00:05Z", deliveredAt: "2026-06-11T09:00:12Z", openedAt: "2026-06-11T10:02:00Z", clickedAt: null, errorReason: null },
  { id: "dl3", recipient: "elif.demir@outlook.com", customerName: "Elif Demir", channel: "email", campaign: "Hafta Sonu Fırsatı", status: "bounced", provider: "Outlook", messageId: "msg_1a9c44", sentAt: "2026-06-07T14:00:03Z", deliveredAt: null, openedAt: null, clickedAt: null, errorReason: { tr: "Kalıcı hata: posta kutusu bulunamadı (550)", en: "Hard bounce: mailbox not found (550)" } },
  { id: "dl4", recipient: "can.aydin@yahoo.com", customerName: "Can Aydın", channel: "email", campaign: "Hafta Sonu Fırsatı", status: "spam", provider: "Yahoo", messageId: "msg_44dd21", sentAt: "2026-06-07T14:00:05Z", deliveredAt: "2026-06-07T14:00:14Z", openedAt: null, clickedAt: null, errorReason: { tr: "Alıcının spam klasörüne düştü", en: "Landed in the recipient's spam folder" } },
  { id: "dl5", recipient: "zeynep.sahin@gmail.com", customerName: "Zeynep Şahin", channel: "sms", campaign: "Hafta Sonu Fırsatı — SMS", status: "clicked", provider: "Turkcell", messageId: "msg_sms_88a1", sentAt: "2026-06-07T15:00:02Z", deliveredAt: "2026-06-07T15:00:06Z", openedAt: null, clickedAt: "2026-06-07T15:12:00Z", errorReason: null },
  { id: "dl6", recipient: "burak.arslan@gmail.com", customerName: "Burak Arslan", channel: "sms", campaign: "Hafta Sonu Fırsatı — SMS", status: "failed", provider: "Vodafone", messageId: "msg_sms_2c91", sentAt: "2026-06-07T15:00:03Z", deliveredAt: null, openedAt: null, clickedAt: null, errorReason: { tr: "Operatör hattı geçici olarak ulaşılamaz durumda", en: "Carrier line temporarily unreachable" } },
  { id: "dl7", recipient: "irem.ozkan@gmail.com", customerName: "İrem Özkan", channel: "whatsapp", campaign: "VIP Müşterilere Özel — WhatsApp", status: "opened", provider: "Meta Cloud API", messageId: "wamid.dl7", sentAt: "2026-06-13T07:39:40Z", deliveredAt: "2026-06-13T07:39:48Z", openedAt: "2026-06-13T07:40:00Z", clickedAt: null, errorReason: null },
  { id: "dl8", recipient: "mert.yildiz@gmail.com", customerName: "Mert Yıldız", channel: "whatsapp", campaign: "Sepetini Unutma — WhatsApp", status: "delivered", provider: "Meta Cloud API", messageId: "wamid.dl8", sentAt: "2026-06-13T02:15:00Z", deliveredAt: "2026-06-13T02:15:09Z", openedAt: null, clickedAt: null, errorReason: null },
  { id: "dl9", recipient: "selin.koc@hotmail.com", customerName: "Selin Koç", channel: "email", campaign: "Sonbahar Koleksiyonu", status: "delivered", provider: "Outlook", messageId: "msg_9c7b10", sentAt: "2026-06-03T10:00:02Z", deliveredAt: "2026-06-03T10:00:09Z", openedAt: null, clickedAt: null, errorReason: null },
  { id: "dl10", recipient: "emre.celik@gmail.com", customerName: "Emre Çelik", channel: "email", campaign: "Sonbahar Koleksiyonu", status: "clicked", provider: "Gmail", messageId: "msg_3fa671", sentAt: "2026-06-03T10:00:03Z", deliveredAt: "2026-06-03T10:00:10Z", openedAt: "2026-06-03T10:05:00Z", clickedAt: "2026-06-03T12:15:00Z", errorReason: null },
  { id: "dl11", recipient: "deniz.aksoy@outlook.com", customerName: "Deniz Aksoy", channel: "sms", campaign: "Sepetini Unutma — SMS", status: "delivered", provider: "Türk Telekom", messageId: "msg_sms_77b4", sentAt: "2026-06-13T00:00:04Z", deliveredAt: "2026-06-13T00:00:09Z", openedAt: null, clickedAt: null, errorReason: null },
  { id: "dl12", recipient: "berk.yalcin@gmail.com", customerName: "Berk Yalçın", channel: "whatsapp", campaign: "Sipariş kargoda — bildirim", status: "clicked", provider: "Meta Cloud API", messageId: "wamid.dl12", sentAt: "2026-06-12T11:00:02Z", deliveredAt: "2026-06-12T11:00:08Z", openedAt: "2026-06-12T11:04:00Z", clickedAt: "2026-06-12T11:06:00Z", errorReason: null },
];

/* ── Recent activity feed ──────────────────────────────────────────────────── */
export interface DActivity {
  id: string;
  who: string;
  action: L;
  target: string;
  at: string;
  tone: "neutral" | "success" | "warning" | "info";
}

export const activity: DActivity[] = [
  { id: "a1", who: "Haziran Bülteni", action: { tr: "gönderildi:", en: "sent to" }, target: "47.210", at: "2026-06-13T09:12:00Z", tone: "success" },
  { id: "a2", who: "Ayşe Yılmaz", action: { tr: "VIP segmentine girdi", en: "entered segment" }, target: "VIP", at: "2026-06-13T08:40:00Z", tone: "info" },
  { id: "a3", who: "Terk Edilen Sepet (SMS)", action: { tr: "dönüştürdü:", en: "converted" }, target: "₺129,00", at: "2026-06-13T07:20:00Z", tone: "success" },
  { id: "a4", who: "Teslimat", action: { tr: "uyardı:", en: "flagged" }, target: "IP ısınması bekliyor", at: "2026-06-12T22:05:00Z", tone: "warning" },
  { id: "a5", who: "Hafta Sonu Fırsatı — SMS", action: { tr: "geliri:", en: "earned" }, target: "₺5.920", at: "2026-06-12T18:48:00Z", tone: "neutral" },
];

/* ── Behavioral events (Customer 360 timeline) ──────────────────────────────── */
export type EventKind =
  | "product_viewed"
  | "add_to_cart"
  | "checkout_started"
  | "purchase_completed"
  | "email_opened"
  | "email_clicked"
  | "sms_clicked"
  | "whatsapp_delivered"
  | "whatsapp_read"
  | "whatsapp_clicked";

export const EVENT_LABEL: Record<EventKind, L> = {
  product_viewed: { tr: "Ürün görüntülendi", en: "Product viewed" },
  add_to_cart: { tr: "Sepete eklendi", en: "Added to cart" },
  checkout_started: { tr: "Ödeme başlatıldı", en: "Checkout started" },
  purchase_completed: { tr: "Satın alma tamamlandı", en: "Purchase completed" },
  email_opened: { tr: "E-posta açıldı", en: "Email opened" },
  email_clicked: { tr: "E-postada tıklandı", en: "Email clicked" },
  sms_clicked: { tr: "SMS'te tıklandı", en: "SMS clicked" },
  whatsapp_delivered: { tr: "WhatsApp iletildi", en: "WhatsApp delivered" },
  whatsapp_read: { tr: "WhatsApp okundu", en: "WhatsApp read" },
  whatsapp_clicked: { tr: "WhatsApp'ta tıklandı", en: "WhatsApp clicked" },
};

export interface CustomerEvent {
  id: string;
  subscriberId: string;
  kind: EventKind;
  detail: string;
  at: string;
}

export const customerEvents: CustomerEvent[] = [
  { id: "e1", subscriberId: "u1", kind: "purchase_completed", detail: "₺412,00 · Sipariş #10482", at: "2026-06-12T14:20:00Z" },
  { id: "e2", subscriberId: "u1", kind: "email_clicked", detail: "Hafta Sonu Fırsatı", at: "2026-06-11T09:32:00Z" },
  { id: "e3", subscriberId: "u1", kind: "sms_clicked", detail: "VIP Müşterilere Özel — SMS", at: "2026-06-10T08:05:00Z" },
  { id: "e4", subscriberId: "u1", kind: "product_viewed", detail: "Saha Çantası", at: "2026-06-09T19:44:00Z" },
  { id: "e5", subscriberId: "u2", kind: "add_to_cart", detail: "Keten çanta · ₺89,00", at: "2026-06-13T02:10:00Z" },
  { id: "e6", subscriberId: "u2", kind: "checkout_started", detail: "Sepet toplamı ₺89,00", at: "2026-06-13T02:14:00Z" },
  { id: "e7", subscriberId: "u2", kind: "email_opened", detail: "Haziran Bülteni", at: "2026-06-11T10:02:00Z" },
  { id: "e8", subscriberId: "u3", kind: "purchase_completed", detail: "₺540,00 · Sipariş #10391", at: "2026-05-19T11:00:00Z" },
  { id: "e9", subscriberId: "u3", kind: "email_clicked", detail: "Sonbahar Koleksiyonu", at: "2026-06-03T12:15:00Z" },
  { id: "e10", subscriberId: "u4", kind: "product_viewed", detail: "Güneş şapkası", at: "2026-05-02T16:20:00Z" },
  { id: "e11", subscriberId: "u5", kind: "purchase_completed", detail: "₺731,00 · Sipariş #10502 (yaşam boyu)", at: "2026-06-08T13:40:00Z" },
  { id: "e12", subscriberId: "u5", kind: "sms_clicked", detail: "Hafta Sonu Fırsatı — SMS", at: "2026-06-07T15:12:00Z" },
  { id: "e13", subscriberId: "u5", kind: "email_opened", detail: "VIP segment — Sonbahar Koleksiyonu", at: "2026-06-03T10:05:00Z" },
  { id: "e14", subscriberId: "u6", kind: "add_to_cart", detail: "Çok satanlar paketi · ₺64,00", at: "2026-06-01T09:00:00Z" },
  { id: "e15", subscriberId: "u7", kind: "checkout_started", detail: "Sepet toplamı ₺119,00", at: "2026-03-22T08:00:00Z" },
  { id: "e16", subscriberId: "u1", kind: "whatsapp_read", detail: "VIP Müşterilere Özel — WhatsApp", at: "2026-06-13T07:40:00Z" },
  { id: "e17", subscriberId: "u2", kind: "whatsapp_clicked", detail: "Sepetini Unutma — WhatsApp", at: "2026-06-13T03:05:00Z" },
  { id: "e18", subscriberId: "u5", kind: "whatsapp_clicked", detail: "VIP Müşterilere Özel — WhatsApp", at: "2026-06-13T08:12:00Z" },
];

/* ── Top customers (audience page table + Customer 360) ────────────────────── */
export interface Subscriber {
  id: string;
  name: string;
  email: string;
  phone: string;
  list: L;
  status: "active" | "unsubscribed" | "bounced";
  joined: string;
  opens: number;
  ltv: number;
  aov: number;
  orders: number;
  lastPurchase: string | null;
  emailConsent: boolean;
  smsConsent: boolean;
  lastSms: string | null;
  smsEngagement: number;
  whatsappConsent: boolean;
  lastWhatsapp: string | null;
  whatsappEngagement: number;
}

export const subscribers: Subscriber[] = [
  { id: "u1", name: "Ayşe Yılmaz", email: "ayse.yilmaz@gmail.com", phone: "+90 532 111 2233", list: { tr: "VIP", en: "VIP" }, status: "active", joined: "2025-02-11", opens: 84, ltv: 412, aov: 103, orders: 4, lastPurchase: "2026-06-12", emailConsent: true, smsConsent: true, lastSms: "2026-06-10T08:05:00Z", smsEngagement: 62, whatsappConsent: true, lastWhatsapp: "2026-06-13T07:40:00Z", whatsappEngagement: 81 },
  { id: "u2", name: "Mehmet Kaya", email: "mehmet.kaya@gmail.com", phone: "+90 533 222 3344", list: { tr: "İlk kez alıcı", en: "First-time buyers" }, status: "active", joined: "2025-04-02", opens: 61, ltv: 289, aov: 96, orders: 3, lastPurchase: "2026-05-28", emailConsent: true, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: true, lastWhatsapp: "2026-06-13T03:05:00Z", whatsappEngagement: 54 },
  { id: "u3", name: "Elif Demir", email: "elif.demir@outlook.com", phone: "+90 534 333 4455", list: { tr: "İlk kez alıcı", en: "First-time buyers" }, status: "active", joined: "2025-05-19", opens: 73, ltv: 540, aov: 135, orders: 4, lastPurchase: "2026-05-19", emailConsent: true, smsConsent: true, lastSms: "2026-04-02T09:00:00Z", smsEngagement: 41, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u4", name: "Can Aydın", email: "can.aydin@yahoo.com", phone: "+90 535 444 5566", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "unsubscribed", joined: "2024-11-30", opens: 12, ltv: 0, aov: 0, orders: 0, lastPurchase: null, emailConsent: false, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u5", name: "Zeynep Şahin", email: "zeynep.sahin@gmail.com", phone: "+90 536 555 6677", list: { tr: "VIP", en: "VIP" }, status: "active", joined: "2025-01-08", opens: 96, ltv: 731, aov: 146, orders: 5, lastPurchase: "2026-06-08", emailConsent: true, smsConsent: true, lastSms: "2026-06-07T15:12:00Z", smsEngagement: 78, whatsappConsent: true, lastWhatsapp: "2026-06-13T08:12:00Z", whatsappEngagement: 89 },
  { id: "u6", name: "Burak Arslan", email: "burak.arslan@gmail.com", phone: "+90 537 666 7788", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "active", joined: "2025-06-01", opens: 28, ltv: 64, aov: 64, orders: 1, lastPurchase: "2026-06-01", emailConsent: true, smsConsent: true, lastSms: null, smsEngagement: 0, whatsappConsent: true, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u7", name: "Selin Koç", email: "selin.koc@hotmail.com", phone: "+90 538 777 8899", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "bounced", joined: "2025-03-22", opens: 5, ltv: 119, aov: 119, orders: 1, lastPurchase: "2025-03-22", emailConsent: false, smsConsent: true, lastSms: "2025-04-01T10:00:00Z", smsEngagement: 12, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u8", name: "Emre Çelik", email: "emre.celik@gmail.com", phone: "+90 539 888 1122", list: { tr: "VIP", en: "VIP" }, status: "active", joined: "2025-01-22", opens: 71, ltv: 388, aov: 97, orders: 4, lastPurchase: "2026-05-30", emailConsent: true, smsConsent: true, lastSms: "2026-05-20T10:00:00Z", smsEngagement: 55, whatsappConsent: true, lastWhatsapp: "2026-06-01T09:00:00Z", whatsappEngagement: 62 },
  { id: "u9", name: "Deniz Aksoy", email: "deniz.aksoy@outlook.com", phone: "+90 541 222 3311", list: { tr: "İlk kez alıcı", en: "First-time buyers" }, status: "active", joined: "2025-07-14", opens: 22, ltv: 76, aov: 76, orders: 1, lastPurchase: "2026-04-02", emailConsent: true, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u10", name: "Mert Yıldız", email: "mert.yildiz@gmail.com", phone: "+90 542 333 4422", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "active", joined: "2024-12-05", opens: 44, ltv: 214, aov: 71, orders: 3, lastPurchase: "2026-05-15", emailConsent: true, smsConsent: true, lastSms: "2026-05-10T08:00:00Z", smsEngagement: 33, whatsappConsent: true, lastWhatsapp: "2026-05-12T10:00:00Z", whatsappEngagement: 40 },
  { id: "u11", name: "İrem Özkan", email: "irem.ozkan@gmail.com", phone: "+90 543 444 5533", list: { tr: "VIP", en: "VIP" }, status: "active", joined: "2024-09-18", opens: 108, ltv: 862, aov: 172, orders: 5, lastPurchase: "2026-06-10", emailConsent: true, smsConsent: true, lastSms: "2026-06-05T09:00:00Z", smsEngagement: 88, whatsappConsent: true, lastWhatsapp: "2026-06-11T09:00:00Z", whatsappEngagement: 91 },
  { id: "u12", name: "Onur Kılıç", email: "onur.kilic@yahoo.com", phone: "+90 544 555 6644", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "active", joined: "2025-08-02", opens: 15, ltv: 58, aov: 58, orders: 1, lastPurchase: "2026-03-11", emailConsent: true, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u13", name: "Ece Kurt", email: "ece.kurt@gmail.com", phone: "+90 545 666 7755", list: { tr: "İlk kez alıcı", en: "First-time buyers" }, status: "active", joined: "2025-09-01", opens: 19, ltv: 91, aov: 91, orders: 1, lastPurchase: "2026-05-01", emailConsent: true, smsConsent: true, lastSms: "2026-04-28T10:00:00Z", smsEngagement: 18, whatsappConsent: true, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u14", name: "Kerem Polat", email: "kerem.polat@hotmail.com", phone: "+90 546 777 8866", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "active", joined: "2024-10-27", opens: 37, ltv: 176, aov: 88, orders: 2, lastPurchase: "2026-04-19", emailConsent: true, smsConsent: true, lastSms: null, smsEngagement: 0, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u15", name: "Melis Acar", email: "melis.acar@gmail.com", phone: "+90 547 888 9977", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "unsubscribed", joined: "2024-08-14", opens: 8, ltv: 0, aov: 0, orders: 0, lastPurchase: null, emailConsent: false, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u16", name: "Berk Yalçın", email: "berk.yalcin@gmail.com", phone: "+90 548 999 1188", list: { tr: "VIP", en: "VIP" }, status: "active", joined: "2024-11-09", opens: 92, ltv: 615, aov: 123, orders: 5, lastPurchase: "2026-06-09", emailConsent: true, smsConsent: true, lastSms: "2026-06-01T09:00:00Z", smsEngagement: 66, whatsappConsent: true, lastWhatsapp: "2026-06-08T09:00:00Z", whatsappEngagement: 74 },
  { id: "u17", name: "Ceren Güneş", email: "ceren.gunes@outlook.com", phone: "+90 549 111 2299", list: { tr: "İlk kez alıcı", en: "First-time buyers" }, status: "active", joined: "2025-10-03", opens: 11, ltv: 65, aov: 65, orders: 1, lastPurchase: "2026-05-22", emailConsent: true, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: true, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u18", name: "Tolga Erdem", email: "tolga.erdem@gmail.com", phone: "+90 551 222 3300", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "active", joined: "2025-02-27", opens: 26, ltv: 142, aov: 71, orders: 2, lastPurchase: "2026-05-06", emailConsent: true, smsConsent: true, lastSms: "2026-04-30T10:00:00Z", smsEngagement: 22, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u19", name: "Derya Tekin", email: "derya.tekin@yahoo.com", phone: "+90 552 333 4411", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "bounced", joined: "2024-07-19", opens: 3, ltv: 0, aov: 0, orders: 0, lastPurchase: null, emailConsent: false, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u20", name: "Oğuzhan Karaca", email: "oguzhan.karaca@gmail.com", phone: "+90 553 444 5522", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "active", joined: "2025-05-30", opens: 33, ltv: 128, aov: 64, orders: 2, lastPurchase: "2026-04-25", emailConsent: true, smsConsent: true, lastSms: "2026-04-20T09:00:00Z", smsEngagement: 29, whatsappConsent: true, lastWhatsapp: "2026-04-22T09:00:00Z", whatsappEngagement: 35 },
];

export function eventsFor(subscriberId: string): CustomerEvent[] {
  return customerEvents
    .filter((e) => e.subscriberId === subscriberId)
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

/* ── Interactive landing demo: mini email builder → send ───────────────────── */
export const demoSegments: { id: string; label: L; size: number }[] = [
  { id: "all", label: { tr: "Tüm müşteriler", en: "All customers" }, size: 48920 },
  { id: "high-ltv", label: { tr: "Yüksek LTV", en: "High LTV" }, size: 4210 },
  { id: "vip", label: { tr: "VIP", en: "VIP" }, size: 3140 },
];

export const demoBlocks: { id: string; label: L; icon: string }[] = [
  { id: "headline", label: { tr: "Başlık", en: "Headline" }, icon: "heading" },
  { id: "image", label: { tr: "Görsel", en: "Image" }, icon: "image" },
  { id: "button", label: { tr: "Buton", en: "Button" }, icon: "mouse-pointer-click" },
];
