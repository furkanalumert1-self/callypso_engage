/**
 * ┌──────────────────────────────────────────────────────────────────────────┐
 * │  app.config.ts — the single source of truth for this starter.            │
 * │                                                                          │
 * │  Every user-facing string is bilingual: { tr: "...", en: "..." }.        │
 * │  The guided setup (run `/setup`, or say "bu projeyi kur") edits this      │
 * │  file plus app/globals.css and .env.local.                               │
 * └──────────────────────────────────────────────────────────────────────────┘
 *
 *  CALLYPSO ENGAGE — a customer retention platform for e-commerce. Segments
 *  customers by behavior and purchase data, then runs Email + SMS automations
 *  to grow retention, repeat purchase and LTV. Not a cold-outreach tool.
 */
import type { L } from "@/lib/i18n/config";

export type IconName = string;

export interface NavItem {
  label: L;
  href: string;
  icon: IconName;
  /** Optional "Soon" / "Beta" style badge shown muted in the sidebar. */
  badge?: L;
  /** Render as disabled/muted (e.g. a not-yet-shipped section). */
  muted?: boolean;
}

export interface NavGroup {
  label: L;
  items: NavItem[];
}

export interface Feature {
  icon: IconName;
  title: L;
  body: L;
}

export interface Stat {
  value: string;
  label: L;
}

export interface PricingTier {
  name: string;
  price: string;
  period?: L;
  tagline: L;
  features: L[];
  cta: L;
  featured?: boolean;
}

export interface FaqItem {
  q: L;
  a: L;
}

export interface Integration {
  key: string;
  name: string;
  envVars: string[];
  required: boolean;
  docsUrl: string;
  purpose: string;
}

export interface AppConfig {
  name: string;
  tagline: L;
  description: L;
  domain: string;
  logoText: string;
  accentName: string;
  marketing: {
    badge: L;
    heroTitle: L;
    heroAccent: L;
    heroSubtitle: L;
    heroCtaPrimary: L;
    heroCtaSecondary: L;
    features: Feature[];
    stats: Stat[];
    pricing: PricingTier[];
    faq: FaqItem[];
  };
  /** Sidebar navigation, grouped (Workspace / Management). */
  navGroups: NavGroup[];
  /** Flat nav (kept for the topbar title lookup + back-compat). */
  nav: NavItem[];
  integrations: Integration[];
}

export const appConfig: AppConfig = {
  name: "Callypso Engage",
  tagline: {
    tr: "Müşterilerini segmentle, Email + SMS ile geri kazan.",
    en: "Segment your customers, win them back with Email + SMS.",
  },
  description: {
    tr: "E-ticaret müşterilerini davranış ve satın alma verilerine göre segmentleyip Email + SMS otomasyonlarıyla retention, tekrar satın alma ve LTV'yi artıran platform. Cold outreach değil — mevcut müşterilerine odaklı.",
    en: "A customer retention platform for e-commerce: segment customers by behavior and purchase data, then run Email + SMS automations to grow retention, repeat purchase and LTV. Not cold outreach — built for your existing customers.",
  },
  domain: "callypsoengage.com",
  logoText: "CE",
  accentName: "deep blue → cyan",

  marketing: {
    badge: { tr: "E-ticaret retention platformu", en: "E-commerce retention platform" },
    heroTitle: {
      tr: "Müşterini segmentle,",
      en: "Segment your customers,",
    },
    heroAccent: {
      tr: "Email + SMS ile geri kazan.",
      en: "win them back with Email + SMS.",
    },
    heroSubtitle: {
      tr: "Davranış ve satın alma verisine göre dinamik segmentler kur, terk edilen sepet ve win-back akışlarını kanal bağımsız otomasyonlarla çalıştır. Callypso Engage açılma, tıklama, SMS teslimi ve geliri tek panelde ölçer.",
      en: "Build dynamic segments from behavior and purchase data, then run abandoned-cart and win-back flows with channel-agnostic automations. Callypso Engage measures opens, clicks, SMS delivery and revenue in one panel.",
    },
    heroCtaPrimary: { tr: "Ücretsiz başla", en: "Start free" },
    heroCtaSecondary: { tr: "Canlı demoyu gör", en: "See the live demo" },
    features: [
      { icon: "users-round", title: { tr: "Davranışsal segmentasyon", en: "Behavioral segmentation" }, body: { tr: "VIP, Yüksek LTV, Terk edilmiş sepet, Churn riski, Pasif — olay ve satın alma verisine göre kendini güncelleyen segmentler.", en: "VIP, High LTV, Abandoned cart, Churn risk, Inactive — segments that update themselves from event and purchase data." } },
      { icon: "workflow", title: { tr: "Kanal bağımsız otomasyon", en: "Channel-agnostic automation" }, body: { tr: "Send Email, Send SMS, Wait, Condition, Purchase check, Consent check adımlarını tek akışta birleştir.", en: "Combine Send Email, Send SMS, Wait, Condition, Purchase check and Consent check steps in one flow." } },
      { icon: "message-circle", title: { tr: "Email + SMS kampanya", en: "Email + SMS campaigns" }, body: { tr: "Aynı kitle ve segmentlere hem e-posta hem SMS gönder; İYS uyumlu onay (consent) takibiyle.", en: "Send to the same audience and segments via email or SMS, with İYS-ready consent tracking." } },
      { icon: "activity", title: { tr: "Davranış olayları", en: "Behavioral events" }, body: { tr: "product_viewed, add_to_cart, checkout_started, purchase_completed ve daha fazlasını Customer 360'ta izle.", en: "Track product_viewed, add_to_cart, checkout_started, purchase_completed and more in Customer 360." } },
      { icon: "user-round", title: { tr: "Customer 360", en: "Customer 360" }, body: { tr: "LTV, AOV, sipariş sayısı, son satın alma, email/SMS onayı ve etkileşimi tek profilde.", en: "LTV, AOV, order count, last purchase, email/SMS consent and engagement in one profile." } },
      { icon: "chart-line", title: { tr: "Gelir atfı", en: "Revenue attribution" }, body: { tr: "Her kampanya ve akışın getirdiği geliri kanal bazında (Email/SMS) gör.", en: "See the revenue each campaign and flow drives, broken down by channel (Email/SMS)." } },
    ],
    stats: [
      { value: "48,920", label: { tr: "izlenen müşteri", en: "tracked customers" } },
      { value: "+18%", label: { tr: "tekrar satın alma", en: "repeat purchase" } },
      { value: "42.6%", label: { tr: "e-posta açılma", en: "email open rate" } },
      { value: "+30%", label: { tr: "otomasyon geliri", en: "revenue from automation" } },
    ],
    pricing: [
      { name: "Free", price: "$0", period: { tr: "/ay", en: "/mo" }, tagline: { tr: "Segmentasyona başla.", en: "Start segmenting." }, features: [{ tr: "1.000 müşteriye kadar", en: "Up to 1,000 customers" }, { tr: "Aylık 12.000 e-posta", en: "12,000 emails/month" }, { tr: "1 otomasyon akışı", en: "1 automation flow" }, { tr: "Temel segmentler", en: "Core segments" }], cta: { tr: "Başla", en: "Get started" } },
      { name: "Growth", price: "$49", period: { tr: "/ay", en: "/mo" }, tagline: { tr: "Büyüyen e-ticaret markaları için.", en: "For growing e-commerce brands." }, features: [{ tr: "25.000 müşteriye kadar", en: "Up to 25,000 customers" }, { tr: "Sınırsız e-posta + SMS kampanyası", en: "Unlimited email + SMS campaigns" }, { tr: "Sınırsız otomasyon akışı", en: "Unlimited automation flows" }, { tr: "Gelir atfı & Customer 360", en: "Revenue attribution & Customer 360" }], cta: { tr: "Ücretsiz dene", en: "Start free trial" }, featured: true },
      { name: "Scale", price: "Custom", tagline: { tr: "Büyük müşteri kitleleri için.", en: "For large customer bases." }, features: [{ tr: "Growth'taki her şey", en: "Everything in Growth" }, { tr: "100k+ müşteri", en: "100k+ customers" }, { tr: "İYS entegrasyon desteği", en: "İYS integration support" }, { tr: "SSO & roller", en: "SSO & roles" }, { tr: "Özel hesap yöneticisi", en: "Dedicated manager" }], cta: { tr: "Satışa ulaş", en: "Contact sales" } },
    ],
    faq: [
      { q: { tr: "Bu soğuk e-posta/SMS aracı mı?", en: "Is this a cold email/SMS tool?" }, a: { tr: "Hayır. Callypso Engage mevcut e-ticaret müşterilerine yönelik izinli retention pazarlaması içindir — segment bazlı Email ve SMS otomasyonları. Soğuk outreach değil.", en: "No. Callypso Engage is for opt-in retention marketing to your existing e-commerce customers — segment-based Email and SMS automations. Not cold outreach." } },
      { q: { tr: "Segmentler nasıl oluşuyor?", en: "How are segments built?" }, a: { tr: "product_viewed, add_to_cart, purchase_completed gibi davranış olayları ve LTV/AOV/sipariş verisiyle VIP, Yüksek LTV, Terk edilmiş sepet, Churn riski gibi segmentler otomatik ve canlı güncellenir.", en: "Behavioral events like product_viewed, add_to_cart and purchase_completed, plus LTV/AOV/order data, automatically build and keep segments like VIP, High LTV, Abandoned cart and Churn risk live." } },
      { q: { tr: "SMS nasıl çalışıyor?", en: "How does SMS work?" }, a: { tr: "Kampanyalar ve otomasyonlar Email/SMS kanalını bağımsız seçer; aynı kitle/segmentler her iki kanalda da kullanılır. Gönderim öncesi SMS onayı (consent/İYS) olan alıcı sayısı gösterilir.", en: "Campaigns and automations pick Email or SMS independently; the same audiences/segments work across both. Before sending, the eligible-recipient count (SMS consent / İYS) is shown." } },
      { q: { tr: "E-ticaret mağazama bağlanır mı?", en: "Does it connect to my store?" }, a: { tr: "Evet. Mağaza senkronu ile siparişleri, ürünleri ve müşterileri çekersin; terk edilen sepet akışları ve kampanya başına gelir otomatik gelir.", en: "Yes. With the store sync you pull orders, products and customers; abandoned-cart flows and per-campaign revenue come automatically." } },
      { q: { tr: "Denemek için anahtar gerekli mi?", en: "Do I need keys to try it?" }, a: { tr: "Hayır. Gerçekçi örnek müşteriler, segmentler, kampanyalar ve otomasyonlarla demo modda açılır — hemen tıklayabilirsin.", en: "No. It boots in demo mode with realistic sample customers, segments, campaigns and automations — click around immediately." } },
      { q: { tr: "İYS uyumlu mu?", en: "Is it İYS-ready?" }, a: { tr: "Mimari, email ve SMS onay (consent) durumlarını müşteri bazında saklayacak ve İYS entegrasyonuna hazır olacak şekilde tasarlandı.", en: "The architecture stores per-customer email and SMS consent state and is designed to be İYS-integration ready." } },
      { q: { tr: "Teknoloji nedir?", en: "What's the stack?" }, a: { tr: "Next.js 16, React 19, Tailwind v4. E-posta/SMS sağlayıcıları + veritabanı + e-ticaret ile bağlanır.", en: "Next.js 16, React 19, Tailwind v4. Wires to email/SMS providers + a database + your e-commerce store." } },
      { q: { tr: "Yayına alabilir miyim?", en: "Can I deploy it?" }, a: { tr: "Evet — standart bir Next.js uygulaması. Vercel'e veya herhangi bir Node sunucusuna gönder.", en: "Yes — it's a standard Next.js app. Push to Vercel or any Node host." } },
    ],
  },

  navGroups: [
    {
      label: { tr: "Çalışma alanı", en: "Workspace" },
      items: [
        { label: { tr: "Panel", en: "Dashboard" }, href: "/dashboard", icon: "layout-dashboard" },
        { label: { tr: "Kampanyalar", en: "Campaigns" }, href: "/campaigns", icon: "send" },
        { label: { tr: "Email", en: "Email" }, href: "/email", icon: "mail" },
        { label: { tr: "SMS", en: "SMS" }, href: "/sms", icon: "message-circle" },
        { label: { tr: "WhatsApp", en: "WhatsApp" }, href: "/whatsapp", icon: "message-square" },
        { label: { tr: "Kitle", en: "Audience" }, href: "/audience", icon: "users-round" },
        { label: { tr: "Otomasyonlar", en: "Automations" }, href: "/automations", icon: "workflow" },
        { label: { tr: "Formlar", en: "Forms" }, href: "/forms", icon: "clipboard-list", badge: { tr: "Yakında", en: "Soon" }, muted: true },
      ],
    },
    {
      label: { tr: "Yönetim", en: "Management" },
      items: [
        { label: { tr: "Şablonlar", en: "Templates" }, href: "/templates", icon: "layout-panel-top", muted: true },
        { label: { tr: "Analitik", en: "Analytics" }, href: "/analytics", icon: "chart-line", muted: true },
        { label: { tr: "Teslimat", en: "Deliverability" }, href: "/deliverability", icon: "shield-check", muted: true },
        { label: { tr: "Entegrasyonlar", en: "Integrations" }, href: "/settings", icon: "plug" },
      ],
    },
  ],

  nav: [
    { label: { tr: "Panel", en: "Dashboard" }, href: "/dashboard", icon: "layout-dashboard" },
    { label: { tr: "Kampanyalar", en: "Campaigns" }, href: "/campaigns", icon: "send" },
    { label: { tr: "SMS", en: "SMS" }, href: "/sms", icon: "message-circle" },
    { label: { tr: "Kitle", en: "Audience" }, href: "/audience", icon: "users-round" },
    { label: { tr: "Otomasyonlar", en: "Automations" }, href: "/automations", icon: "workflow" },
    { label: { tr: "Ayarlar", en: "Settings" }, href: "/settings", icon: "settings" },
  ],

  integrations: [
    {
      key: "email_provider",
      name: "Resend",
      envVars: ["RESEND_API_KEY"],
      required: false,
      docsUrl: "https://resend.com/docs/api-reference/introduction",
      purpose: "Email-sending API (deliverability, domains, webhooks). Without it, email sends are demo data. Postmark / Amazon SES work the same way.",
    },
    {
      key: "sms_provider",
      name: "SMS provider",
      envVars: ["SMS_PROVIDER_API_KEY", "SMS_SENDER_ID"],
      required: false,
      docsUrl: "https://callypsoengage.com/docs/sms",
      purpose: "SMS-sending provider (Twilio, Netgsm or any İYS-registered gateway). Without it, SMS sends run in demo mode. Swap providers behind the same interface.",
    },
    {
      key: "whatsapp_provider",
      name: "WhatsApp Business Platform",
      envVars: ["WHATSAPP_PROVIDER_API_KEY", "WHATSAPP_PHONE_NUMBER_ID"],
      required: false,
      docsUrl: "https://developers.facebook.com/docs/whatsapp/cloud-api",
      purpose: "WhatsApp Business Platform access — direct Meta Cloud API or a BSP (Netgsm, 360dialog, Twilio). Without it, WhatsApp sends run in demo mode and templates stay unsubmitted.",
    },
    {
      key: "supabase",
      name: "Supabase",
      envVars: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"],
      required: false,
      docsUrl: "https://supabase.com/dashboard/project/_/settings/api",
      purpose: "Database & auth — stores customers, events, segments, campaigns and automations. Without it, the app runs in demo mode.",
    },
    {
      key: "commerce",
      name: "E-commerce sync",
      envVars: ["COMMERCE_STORE_DOMAIN", "COMMERCE_ADMIN_ACCESS_TOKEN"],
      required: false,
      docsUrl: "https://shopify.dev/docs/api/admin",
      purpose: "Pulls orders, products and customers for behavioral events, LTV/AOV and cart flows. Works with Shopify-style admin APIs.",
    },
    {
      key: "iys",
      name: "İYS (consent registry)",
      envVars: ["IYS_API_KEY", "IYS_BRAND_CODE"],
      required: false,
      docsUrl: "https://iys.org.tr/",
      purpose: "Turkey's İYS consent registry for email/SMS marketing permission. Without it, consent is tracked locally only.",
    },
  ],
};

export default appConfig;
