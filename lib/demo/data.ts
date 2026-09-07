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
    { key: "customers", label: { tr: "Müşteriler", en: "Customers" }, value: "48,920", delta: 4.8, hint: { tr: "geçen aya göre", en: "vs last month" }, color: "var(--color-chip-open)" },
    { key: "repeat", label: { tr: "Tekrar satın alma", en: "Repeat purchase" }, value: "18.4%", delta: 2.6, hint: { tr: "son 90 gün", en: "last 90 days" }, color: "var(--color-chip-click)" },
    { key: "ltv", label: { tr: "Ort. LTV", en: "Avg LTV" }, value: "$286", delta: 5.1, hint: { tr: "tüm müşteriler", en: "all customers" }, color: "var(--color-chip-bounce)" },
    { key: "rev", label: { tr: "Otomasyon geliri", en: "Automation revenue" }, value: "$38,140", delta: 12.4, hint: { tr: "bu ay", en: "this month" }, color: "var(--color-chip-revenue)" },
  ],
  email: [
    { key: "sent", label: { tr: "E-posta gönderildi", en: "Emails sent" }, value: "89,570", delta: 6.2, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-open)" },
    { key: "open", label: { tr: "Açılma oranı", en: "Open rate" }, value: "42.6%", delta: 2.1, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-click)" },
    { key: "click", label: { tr: "Tıklama oranı", en: "Click rate" }, value: "6.9%", delta: 0.8, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-bounce)" },
    { key: "rev", label: { tr: "E-postadan gelir", en: "Revenue from email" }, value: "$29,830", delta: 11.1, hint: { tr: "bu ay", en: "this month" }, color: "var(--color-chip-revenue)" },
  ],
  sms: [
    { key: "sent", label: { tr: "SMS gönderildi", en: "SMS sent" }, value: "12,640", delta: 9.4, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-open)" },
    { key: "delivered", label: { tr: "Teslim oranı", en: "Delivery rate" }, value: "97.8%", delta: 0.6, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-deliver)" },
    { key: "click", label: { tr: "Tıklama oranı", en: "Click rate" }, value: "11.3%", delta: 1.9, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-bounce)" },
    { key: "rev", label: { tr: "SMS'ten gelir", en: "Revenue from SMS" }, value: "$8,310", delta: 16.7, hint: { tr: "bu ay", en: "this month" }, color: "var(--color-chip-revenue)" },
  ],
  whatsapp: [
    { key: "sent", label: { tr: "WhatsApp gönderildi", en: "WhatsApp sent" }, value: "7,420", delta: 21.3, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-success)" },
    { key: "read", label: { tr: "Okunma oranı", en: "Read rate" }, value: "88.2%", delta: 1.4, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-open)" },
    { key: "click", label: { tr: "Tıklama oranı", en: "Click rate" }, value: "19.6%", delta: 3.2, hint: { tr: "son 30 gün", en: "last 30 days" }, color: "var(--color-chip-bounce)" },
    { key: "rev", label: { tr: "WhatsApp'tan gelir", en: "Revenue from WhatsApp" }, value: "$11,960", delta: 24.5, hint: { tr: "bu ay", en: "this month" }, color: "var(--color-chip-revenue)" },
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
}

export const whatsappTemplates: WhatsappTemplate[] = [
  { id: "wt1", name: "cart_reminder_tr", category: "marketing", status: "approved", body: "Merhaba {{1}}, sepetinde {{2}} seni bekliyor! Siparişini tamamla: {{3}}" },
  { id: "wt2", name: "order_confirmed_tr", category: "utility", status: "approved", body: "Siparişin alındı 🎉 #{{1}} numaralı siparişin hazırlanıyor. Kargoya verildiğinde haber vereceğiz." },
  { id: "wt3", name: "order_shipped_tr", category: "utility", status: "approved", body: "Siparişin kargoya verildi 📦 Takip için: {{1}}" },
  { id: "wt4", name: "vip_early_access_tr", category: "marketing", status: "approved", body: "Sen VIP'sin 💜 Yeni koleksiyona 24 saat erken erişimin var: {{1}}" },
  { id: "wt5", name: "otp_login_tr", category: "authentication", status: "approved", body: "Doğrulama kodun: {{1}}. Kimseyle paylaşma." },
  { id: "wt6", name: "winback_15off_tr", category: "marketing", status: "pending", body: "Seni özledik 💜 Geri dönüşe özel %15 indirim: {{1}}" },
];

/* ── Email template library ──────────────────────────────────────────────── */
export type EmailBlock = { kind: "logo" | "hero" | "text" | "button" | "products" | "footer"; text?: string };

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  previewText: string;
  blocks: EmailBlock[];
}

export const emailTemplates: EmailTemplate[] = [
  {
    id: "et1",
    name: "Newsletter",
    subject: "Bu ayın öne çıkanları",
    previewText: "Yeni gelenler, favoriler ve bir sürpriz seni bekliyor.",
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "Bu Ayın Öne Çıkanları" },
      { kind: "text", text: "Yeni gelen ürünler ve topluluğun favorileri — hepsi bu sayıda." },
      { kind: "button", text: "Koleksiyonu gör" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "et2",
    name: "Flash sale",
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
    id: "et3",
    name: "Welcome",
    subject: "Aramıza hoş geldin 👋",
    previewText: "İlk siparişine özel %10 indirim hediyemiz.",
    blocks: [
      { kind: "logo" },
      { kind: "hero", text: "Hoş geldin 👋" },
      { kind: "text", text: "Burada olduğun için mutluyuz. Teşekkür olarak ilk siparişine %10 indirim hazırladık." },
      { kind: "button", text: "%10 indirimi kullan" },
      { kind: "footer" },
    ],
  },
];

export const campaigns: Campaign[] = [
  {
    id: "c1",
    name: "June Newsletter",
    channel: "email",
    subject: "☀️ Your summer edit is here — 6 picks inside",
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
      { label: "Hero CTA — Shop the edit", clicks: 1840 },
      { label: "Product: Linen tote", clicks: 902 },
      { label: "Product: Sun hat", clicks: 611 },
      { label: "Footer — Browse all", clicks: 573 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "The Summer Edit" },
      { kind: "text", text: "Six pieces we're reaching for all season. Light, easy, and ready to ship." },
      { kind: "button", text: "Shop the edit" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "c2",
    name: "Welcome series — Email 1",
    channel: "email",
    subject: "Welcome to the family 👋 Here's 10% off",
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
      { label: "Claim 10% off", clicks: 612 },
      { label: "Our story", clicks: 188 },
      { label: "Best sellers", clicks: 144 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "Welcome 👋" },
      { kind: "text", text: "We're so glad you're here. As a thank you, here's 10% off your first order." },
      { kind: "button", text: "Claim 10% off" },
      { kind: "footer" },
    ],
  },
  {
    id: "c3",
    name: "Abandoned cart — Reminder",
    channel: "email",
    subject: "You left something behind…",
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
      { label: "Return to cart", clicks: 281 },
      { label: "View item", clicks: 119 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "Still thinking it over?" },
      { kind: "text", text: "Your cart is waiting. Complete your order before it sells out." },
      { kind: "button", text: "Return to cart" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "c4",
    name: "Flash sale — 48h",
    channel: "email",
    subject: "⚡ 48 hours only: 25% off everything",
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
      { label: "Shop the sale", clicks: 1980 },
      { label: "New arrivals", clicks: 712 },
      { label: "Footer — Unsubscribe", clicks: 41 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "25% OFF — 48H ONLY" },
      { kind: "text", text: "Our biggest sale of the season. No code needed — discount applied at checkout." },
      { kind: "button", text: "Shop the sale" },
      { kind: "footer" },
    ],
  },
  {
    id: "c5",
    name: "Product launch — The Field Bag",
    channel: "email",
    subject: "Meet The Field Bag 🎒 made to last",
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
      { label: "Shop The Field Bag", clicks: 884 },
      { label: "See the story", clicks: 301 },
      { label: "Reviews", clicks: 164 },
    ],
    preview: [
      { kind: "logo" },
      { kind: "hero", text: "The Field Bag" },
      { kind: "text", text: "Waxed canvas, brass hardware, a lifetime guarantee. Built for everywhere you go." },
      { kind: "button", text: "Shop now" },
      { kind: "products" },
      { kind: "footer" },
    ],
  },
  {
    id: "c6",
    name: "July Newsletter",
    channel: "email",
    subject: "Mid-year favorites + what's next",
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
      { kind: "hero", text: "Mid-year favorites" },
      { kind: "text", text: "A round-up of everything you loved — and a sneak peek at what's coming." },
      { kind: "button", text: "Read the edit" },
      { kind: "footer" },
    ],
  },
  {
    id: "c7",
    name: "Win-back — We miss you",
    channel: "email",
    subject: "We miss you 💜 here's 15% to come back",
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
      { kind: "hero", text: "We miss you 💜" },
      { kind: "text", text: "It's been a while. Here's 15% off to welcome you back — no strings." },
      { kind: "button", text: "Come back" },
      { kind: "footer" },
    ],
  },
  /* ── SMS campaigns ─────────────────────────────────────────────────────── */
  {
    id: "s1",
    name: "Flash sale — SMS blast",
    channel: "sms",
    subject: "",
    message: "⚡ 48h only: 25% off everything at Northwind. Shop now: nrwnd.co/sale (Reply STOP to opt out)",
    senderId: "NORTHWIND",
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
    links: [{ label: "nrwnd.co/sale", clicks: 907 }],
    preview: [],
  },
  {
    id: "s2",
    name: "Abandoned cart — SMS nudge",
    channel: "sms",
    subject: "",
    message: "Still thinking it over? Your cart is waiting — complete your order: nrwnd.co/cart",
    senderId: "NORTHWIND",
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
    links: [{ label: "nrwnd.co/cart", clicks: 200 }],
    preview: [],
  },
  {
    id: "s3",
    name: "VIP early access — SMS",
    channel: "sms",
    subject: "",
    message: "You're VIP 💜 24h early access to our new drop before anyone else: nrwnd.co/vip",
    senderId: "NORTHWIND",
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
    name: "Abandoned cart — WhatsApp nudge",
    channel: "whatsapp",
    subject: "",
    message: "Merhaba Maria, sepetinde Linen tote seni bekliyor! Siparişini tamamla: nrwnd.co/cart",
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
    links: [{ label: "nrwnd.co/cart", clicks: 293 }],
    preview: [],
  },
  {
    id: "w2",
    name: "Sipariş kargoda — bildirim",
    channel: "whatsapp",
    subject: "",
    message: "Siparişin kargoya verildi 📦 Takip için: nrwnd.co/track/10482",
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
    links: [{ label: "nrwnd.co/track", clicks: 1294 }],
    preview: [],
  },
  {
    id: "w3",
    name: "VIP early access — WhatsApp",
    channel: "whatsapp",
    subject: "",
    message: "Sen VIP'sin 💜 Yeni koleksiyona 24 saat erken erişimin var: nrwnd.co/vip",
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
  domain: "callypsoengage.com",
  checks: [
    { key: "spf", label: { tr: "SPF kaydı", en: "SPF record" } as L, ok: true },
    { key: "dkim", label: { tr: "DKIM imzası", en: "DKIM signing" } as L, ok: true },
    { key: "dmarc", label: { tr: "DMARC politikası", en: "DMARC policy" } as L, ok: true },
    { key: "warmup", label: { tr: "IP ısınması", en: "IP warm-up" } as L, ok: false },
  ],
};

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
  { id: "a1", who: "June Newsletter", action: { tr: "gönderildi:", en: "sent to" }, target: "47,210", at: "2026-06-13T09:12:00Z", tone: "success" },
  { id: "a2", who: "Maria Gomez", action: { tr: "VIP segmentine girdi", en: "entered segment" }, target: "VIP", at: "2026-06-13T08:40:00Z", tone: "info" },
  { id: "a3", who: "Abandoned Cart (SMS)", action: { tr: "dönüştürdü:", en: "converted" }, target: "$129.00", at: "2026-06-13T07:20:00Z", tone: "success" },
  { id: "a4", who: "Deliverability", action: { tr: "uyardı:", en: "flagged" }, target: "IP warm-up pending", at: "2026-06-12T22:05:00Z", tone: "warning" },
  { id: "a5", who: "Flash sale — SMS blast", action: { tr: "geliri:", en: "earned" }, target: "$5,920", at: "2026-06-12T18:48:00Z", tone: "neutral" },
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
  { id: "e1", subscriberId: "u1", kind: "purchase_completed", detail: "$412.00 · Order #10482", at: "2026-06-12T14:20:00Z" },
  { id: "e2", subscriberId: "u1", kind: "email_clicked", detail: "Flash sale — 48h", at: "2026-06-11T09:32:00Z" },
  { id: "e3", subscriberId: "u1", kind: "sms_clicked", detail: "VIP early access — SMS", at: "2026-06-10T08:05:00Z" },
  { id: "e4", subscriberId: "u1", kind: "product_viewed", detail: "The Field Bag", at: "2026-06-09T19:44:00Z" },
  { id: "e5", subscriberId: "u2", kind: "add_to_cart", detail: "Linen tote · $89.00", at: "2026-06-13T02:10:00Z" },
  { id: "e6", subscriberId: "u2", kind: "checkout_started", detail: "Cart total $89.00", at: "2026-06-13T02:14:00Z" },
  { id: "e7", subscriberId: "u2", kind: "email_opened", detail: "June Newsletter", at: "2026-06-11T10:02:00Z" },
  { id: "e8", subscriberId: "u3", kind: "purchase_completed", detail: "$540.00 · Order #10391", at: "2026-05-19T11:00:00Z" },
  { id: "e9", subscriberId: "u3", kind: "email_clicked", detail: "Product launch — The Field Bag", at: "2026-06-03T12:15:00Z" },
  { id: "e10", subscriberId: "u4", kind: "product_viewed", detail: "Sun hat", at: "2026-05-02T16:20:00Z" },
  { id: "e11", subscriberId: "u5", kind: "purchase_completed", detail: "$731.00 · Order #10502 (lifetime)", at: "2026-06-08T13:40:00Z" },
  { id: "e12", subscriberId: "u5", kind: "sms_clicked", detail: "Flash sale — SMS blast", at: "2026-06-07T15:12:00Z" },
  { id: "e13", subscriberId: "u5", kind: "email_opened", detail: "VIP segment — Product launch", at: "2026-06-03T10:05:00Z" },
  { id: "e14", subscriberId: "u6", kind: "add_to_cart", detail: "Best sellers bundle · $64.00", at: "2026-06-01T09:00:00Z" },
  { id: "e15", subscriberId: "u7", kind: "checkout_started", detail: "Cart total $119.00", at: "2026-03-22T08:00:00Z" },
  { id: "e16", subscriberId: "u1", kind: "whatsapp_read", detail: "VIP early access — WhatsApp", at: "2026-06-13T07:40:00Z" },
  { id: "e17", subscriberId: "u2", kind: "whatsapp_clicked", detail: "Abandoned cart — WhatsApp nudge", at: "2026-06-13T03:05:00Z" },
  { id: "e18", subscriberId: "u5", kind: "whatsapp_clicked", detail: "VIP early access — WhatsApp", at: "2026-06-13T08:12:00Z" },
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
  { id: "u1", name: "Maria Gomez", email: "maria@northwind.co", phone: "+90 532 111 2233", list: { tr: "VIP", en: "VIP" }, status: "active", joined: "2025-02-11", opens: 84, ltv: 412, aov: 103, orders: 4, lastPurchase: "2026-06-12", emailConsent: true, smsConsent: true, lastSms: "2026-06-10T08:05:00Z", smsEngagement: 62, whatsappConsent: true, lastWhatsapp: "2026-06-13T07:40:00Z", whatsappEngagement: 81 },
  { id: "u2", name: "Liam Chen", email: "liam@parable.io", phone: "+90 533 222 3344", list: { tr: "İlk kez alıcı", en: "First-time buyers" }, status: "active", joined: "2025-04-02", opens: 61, ltv: 289, aov: 96, orders: 3, lastPurchase: "2026-05-28", emailConsent: true, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: true, lastWhatsapp: "2026-06-13T03:05:00Z", whatsappEngagement: 54 },
  { id: "u3", name: "Nadia Park", email: "nadia@formwork.studio", phone: "+90 534 333 4455", list: { tr: "İlk kez alıcı", en: "First-time buyers" }, status: "active", joined: "2025-05-19", opens: 73, ltv: 540, aov: 135, orders: 4, lastPurchase: "2026-05-19", emailConsent: true, smsConsent: true, lastSms: "2026-04-02T09:00:00Z", smsEngagement: 41, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u4", name: "Tom Reilly", email: "tom@cedarworks.com", phone: "+90 535 444 5566", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "unsubscribed", joined: "2024-11-30", opens: 12, ltv: 0, aov: 0, orders: 0, lastPurchase: null, emailConsent: false, smsConsent: false, lastSms: null, smsEngagement: 0, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u5", name: "Aisha Khan", email: "aisha@lumen.app", phone: "+90 536 555 6677", list: { tr: "VIP", en: "VIP" }, status: "active", joined: "2025-01-08", opens: 96, ltv: 731, aov: 146, orders: 5, lastPurchase: "2026-06-08", emailConsent: true, smsConsent: true, lastSms: "2026-06-07T15:12:00Z", smsEngagement: 78, whatsappConsent: true, lastWhatsapp: "2026-06-13T08:12:00Z", whatsappEngagement: 89 },
  { id: "u6", name: "Diego Santos", email: "diego@harvest.farm", phone: "+90 537 666 7788", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "active", joined: "2025-06-01", opens: 28, ltv: 64, aov: 64, orders: 1, lastPurchase: "2026-06-01", emailConsent: true, smsConsent: true, lastSms: null, smsEngagement: 0, whatsappConsent: true, lastWhatsapp: null, whatsappEngagement: 0 },
  { id: "u7", name: "Emma Wright", email: "emma@brightline.dev", phone: "+90 538 777 8899", list: { tr: "Tüm müşteriler", en: "All customers" }, status: "bounced", joined: "2025-03-22", opens: 5, ltv: 119, aov: 119, orders: 1, lastPurchase: "2025-03-22", emailConsent: false, smsConsent: true, lastSms: "2025-04-01T10:00:00Z", smsEngagement: 12, whatsappConsent: false, lastWhatsapp: null, whatsappEngagement: 0 },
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
