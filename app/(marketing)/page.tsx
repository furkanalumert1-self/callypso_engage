"use client";

import Link from "next/link";
import {
  ArrowRight,
  Check,
  Minus,
  Plus,
  Quote,
  Star,
  Mail,
  MousePointerClick,
  Workflow,
  Clock,
  GitBranch,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import appConfig from "@/app.config";
import { Icon } from "@/components/ui/icon";
import { FlowDemo } from "@/components/marketing/flow-demo";
import { ProductPreview, CompanyMark } from "@/components/marketing/marks";
import { useLang } from "@/components/i18n/language-provider";
import { cn } from "@/lib/utils";
import type { L } from "@/lib/i18n/config";

/* ─────────────────────────────────────────────────────────────────────────────
   Local bilingual copy that doesn't belong in app.config.ts. Everything here is
   { tr, en } and resolved through the active language via tt(). The hero, the
   features grid, pricing and the FAQ pull from app.config.ts (the single source
   of truth); the richer storytelling lives here so the config stays clean.
   ───────────────────────────────────────────────────────────────────────────── */

/* Three green-check benefits next to the hero. */
const HERO_BENEFITS: L[] = [
  { tr: "Sürükle-bırak ile dakikalar içinde marka uyumlu e-posta", en: "On-brand emails in minutes with drag-and-drop" },
  { tr: "Hoş geldin ve sepet otomasyonları uykunda gelir getirir", en: "Welcome & cart automations earn while you sleep" },
  { tr: "Açılma, tıklama ve gelir — hepsi tek panelde", en: "Opens, clicks and revenue — all in one panel" },
];

/* Inline-SVG fake-company marks (resolved in components/marketing/marks.tsx). */
const TRUSTED = ["Northwind", "Parable", "Formwork", "Cedarworks", "Lumen", "Harvest", "Brightline", "Meridian"];

/* How-it-works: grow list → build → automate → analyze. */
const HOW_STEPS: { n: string; icon: string; title: L; body: L }[] = [
  {
    n: "01",
    icon: "clipboard-list",
    title: { tr: "Listeni büyüt", en: "Grow your list" },
    body: { tr: "Gömülü formlar, açılır pencereler ve açılış sayfalarıyla yeni aboneleri topla. Hepsi marka renginde.", en: "Capture subscribers with embedded forms, pop-ups and landing pages. All in your brand color." },
  },
  {
    n: "02",
    icon: "layout-panel-top",
    title: { tr: "E-postanı tasarla", en: "Build your email" },
    body: { tr: "Blok tabanlı editörle bülteni ya da kampanyayı kur — kod yok, her ekranda kusursuz.", en: "Compose a newsletter or campaign in the block editor — no code, pixel-perfect everywhere." },
  },
  {
    n: "03",
    icon: "workflow",
    title: { tr: "Otomatikleştir", en: "Automate" },
    body: { tr: "Hoş geldin serisi, terk edilen sepet ve doğum günü akışlarını bir kez kur, sonra unut.", en: "Set up welcome series, abandoned cart and birthday flows once, then forget them." },
  },
  {
    n: "04",
    icon: "chart-line",
    title: { tr: "Ölç & büyüt", en: "Analyze & grow" },
    body: { tr: "Her kampanyanın getirdiği geliri gör, kazananı A/B test et ve büyümeyi izle.", en: "See revenue per campaign, A/B test the winner, and watch your growth compound." },
  },
];

/* Comparison table: Mailchimp / manual / Callypso Engage. */
type CompareValue = boolean | L | string;
const COMPARE: { feature: L; manual: CompareValue; mailchimp: CompareValue; callypso: CompareValue }[] = [
  { feature: { tr: "Davranışsal segmentasyon", en: "Behavioral segmentation" }, manual: { tr: "Elle", en: "Manual" }, mailchimp: { tr: "Üst plan", en: "Higher tier" }, callypso: true },
  { feature: { tr: "Kanal bağımsız otomasyon (Email+SMS)", en: "Channel-agnostic automation (Email+SMS)" }, manual: false, mailchimp: { tr: "Sınırlı", en: "Limited" }, callypso: true },
  { feature: { tr: "Customer 360 (LTV/AOV/olaylar)", en: "Customer 360 (LTV/AOV/events)" }, manual: false, mailchimp: false, callypso: true },
  { feature: { tr: "Kampanya başına gelir atfı", en: "Revenue attribution per campaign" }, manual: false, mailchimp: { tr: "Eklenti", en: "Add-on" }, callypso: true },
  { feature: { tr: "İYS-hazır SMS onayı", en: "İYS-ready SMS consent" }, manual: false, mailchimp: false, callypso: true },
  { feature: { tr: "Teslim edilebilirlik paneli", en: "Deliverability panel" }, manual: false, mailchimp: { tr: "Kısmi", en: "Partial" }, callypso: true },
  { feature: { tr: "Müşteri başına fiyat", en: "Price per customer" }, manual: { tr: "Zaman", en: "Your time" }, mailchimp: "$$$", callypso: "$" },
];

/* Testimonials with SVG-initial avatars + a metric chip. */
const TESTIMONIALS: { quote: L; name: string; role: L; initials: string; metric: L }[] = [
  { quote: { tr: "Hoş geldin serisini kurduğumuz hafta e-postadan gelirimiz %30 arttı. Artık uykuda satış yapıyoruz.", en: "The week we set up the welcome series, revenue from email jumped 30%. We sell in our sleep now." }, name: "Maria Gomez", role: { tr: "Kurucu · Northwind", en: "Founder · Northwind" }, initials: "MG", metric: { tr: "gelir +%30", en: "revenue +30%" } },
  { quote: { tr: "Açılma oranımız %28'den %46'ya çıktı. Konu satırı A/B testleri tek başına bunu sağladı.", en: "Our open rate went from 28% to 46%. Subject-line A/B tests did that on their own." }, name: "Liam Chen", role: { tr: "Pazarlama · Parable", en: "Marketing · Parable" }, initials: "LC", metric: { tr: "açılma %46", en: "46% opens" } },
  { quote: { tr: "Terk edilen sepet akışı ilk ayında masrafının 14 katını çıkardı. Kurulumu bir öğleden sonra sürdü.", en: "The abandoned-cart flow paid for itself 14x in its first month. Setup took one afternoon." }, name: "Nadia Park", role: { tr: "E-ticaret · Formwork", en: "Ecommerce · Formwork" }, initials: "NP", metric: { tr: "14x ROI", en: "14x ROI" } },
  { quote: { tr: "Mailchimp'ten geçtik ve hem daha hızlı hem daha ucuz. Segmentler nihayet mantıklı çalışıyor.", en: "We moved off Mailchimp and it's both faster and cheaper. Segments finally make sense." }, name: "Tom Reilly", role: { tr: "Operasyon · Cedarworks", en: "Ops · Cedarworks" }, initials: "TR", metric: { tr: "%40 tasarruf", en: "40% cheaper" } },
  { quote: { tr: "Yaratıcı bir markayım, geliştirici değilim. Yine de ilk kampanyamı beş dakikada gönderdim.", en: "I'm a creator, not a developer. I still sent my first campaign in five minutes." }, name: "Aisha Khan", role: { tr: "İçerik üreticisi · Lumen", en: "Creator · Lumen" }, initials: "AK", metric: { tr: "5 dk kurulum", en: "5-min setup" } },
  { quote: { tr: "Teslim edilebilirlik paneli bizi spam klasöründen çıkardı. Gelen kutusu oranımız %96.", en: "The deliverability panel got us out of the spam folder. Our inbox rate is now 96%." }, name: "Diego Santos", role: { tr: "Büyüme · Harvest", en: "Growth · Harvest" }, initials: "DS", metric: { tr: "%96 gelen kutusu", en: "96% inbox" } },
];

/* Automations deep-dive: three flows, each with steps. */
const AUTO_FLOWS: { icon: typeof Workflow; name: L; trigger: L; result: L; steps: { label: L; kind: "trigger" | "email" | "wait" | "condition" }[] }[] = [
  {
    icon: Sparkles,
    name: { tr: "Hoş geldin serisi", en: "Welcome series" },
    trigger: { tr: "Listeye abone olunca", en: "On list signup" },
    result: { tr: "%22 dönüşüm · $18.6K gelir", en: "22% conversion · $18.6K revenue" },
    steps: [
      { label: { tr: "Abone oldu", en: "Subscribed" }, kind: "trigger" },
      { label: { tr: "Hoş geldin + %10", en: "Welcome + 10%" }, kind: "email" },
      { label: { tr: "2 gün bekle", en: "Wait 2 days" }, kind: "wait" },
      { label: { tr: "Hikayemiz", en: "Our story" }, kind: "email" },
      { label: { tr: "Satın aldı mı?", en: "Purchased?" }, kind: "condition" },
      { label: { tr: "Çok satanlar", en: "Best sellers" }, kind: "email" },
    ],
  },
  {
    icon: MousePointerClick,
    name: { tr: "Terk edilen sepet", en: "Abandoned cart" },
    trigger: { tr: "Sepet 1 saat boşta kalınca", en: "Cart idle 1 hour" },
    result: { tr: "%18.7 dönüşüm · $24.3K gelir", en: "18.7% conversion · $24.3K revenue" },
    steps: [
      { label: { tr: "Sepet terk edildi", en: "Cart abandoned" }, kind: "trigger" },
      { label: { tr: "1 saat bekle", en: "Wait 1 hour" }, kind: "wait" },
      { label: { tr: "Hatırlatma", en: "Reminder" }, kind: "email" },
      { label: { tr: "1 gün bekle", en: "Wait 1 day" }, kind: "wait" },
      { label: { tr: "%10 teşvik", en: "10% nudge" }, kind: "email" },
    ],
  },
  {
    icon: TrendingUp,
    name: { tr: "Geri kazanım", en: "Win-back" },
    trigger: { tr: "180 gün etkileşim yok", en: "No activity 180d" },
    result: { tr: "%14 dönüşüm · $4.1K gelir", en: "14% conversion · $4.1K revenue" },
    steps: [
      { label: { tr: "Pasif oldu", en: "Went lapsed" }, kind: "trigger" },
      { label: { tr: "Seni özledik", en: "We miss you" }, kind: "email" },
      { label: { tr: "3 gün bekle", en: "Wait 3 days" }, kind: "wait" },
      { label: { tr: "%15 kupon", en: "15% coupon" }, kind: "email" },
    ],
  },
];

/* Stat cards under the automations headline (kind → color). */
const STEP_DOT: Record<string, string> = {
  trigger: "var(--color-primary)",
  email: "var(--color-chip-open)",
  wait: "var(--color-border)",
  condition: "var(--color-warning)",
};

/* Who Callypso Engage is for — use-case cards. */
const USE_CASES: { icon: string; title: L; body: L }[] = [
  { icon: "shopping-bag", title: { tr: "E-ticaret markaları", en: "E-commerce brands" }, body: { tr: "Shopify'ı bağla, terk edilen sepet ve geri sipariş akışlarıyla her kampanyanın gelirini gör.", en: "Connect Shopify, run cart and re-order flows, and see revenue on every campaign." } },
  { icon: "pen-line", title: { tr: "İçerik üreticileri", en: "Creators & writers" }, body: { tr: "Bültenini büyüt, abonelerinle düzenli buluş ve ücretli katmanlarla gelir kazan.", en: "Grow your newsletter, show up for subscribers regularly, and monetize with paid tiers." } },
  { icon: "store", title: { tr: "Yerel işletmeler", en: "Local businesses" }, body: { tr: "QR ve form kayıtlarıyla liste topla, kampanya ve kuponları tek tıkla gönder.", en: "Build a list from QR and form signups, then send campaigns and coupons in one click." } },
  { icon: "briefcase", title: { tr: "Ajanslar", en: "Agencies" }, body: { tr: "Birden çok müşteri listesini yönet, marka renginde şablonlarla hızlıca gönder.", en: "Manage multiple client lists and ship fast with on-brand templates." } },
];

/* Deep-dive feature blocks (alternating, with an illustrative panel). */
const DEEP_DIVE: { eyebrow: L; title: L; body: L; points: L[]; reverse?: boolean }[] = [
  {
    eyebrow: { tr: "Tasarımcı", en: "Builder" },
    title: { tr: "Kod yazmadan güzel e-postalar", en: "Beautiful emails, zero code" },
    body: { tr: "Blok tabanlı editörle başlık, görsel, ürün ızgarası ve buton sürükle. Marka renklerin ve fontların otomatik uygulanır, her cihazda kusursuz görünür.", en: "Drag in headlines, images, product grids and buttons with the block editor. Your brand colors and fonts apply automatically and look perfect on every device." },
    points: [
      { tr: "Hazır, marka uyumlu şablonlar", en: "Ready-made, on-brand templates" },
      { tr: "Ürün ızgarası ve dinamik içerik", en: "Product grids and dynamic content" },
      { tr: "Mobil önizleme ve karanlık mod", en: "Mobile preview and dark-mode check" },
    ],
  },
  {
    eyebrow: { tr: "Segmentasyon", en: "Segmentation" },
    title: { tr: "Doğru kişiye, doğru mesaj", en: "Right message, right person" },
    body: { tr: "Davranışa, satın alma geçmişine ve etkileşime göre dinamik segmentler kur. Segmentler abone verisi değiştikçe kendini günceller — elle liste yönetimi yok.", en: "Build dynamic segments by behavior, purchase history and engagement. Segments update themselves as subscriber data changes — no manual list management." },
    points: [
      { tr: "Etkileşim ve harcamaya göre kurallar", en: "Rules by engagement and spend" },
      { tr: "Kendini güncelleyen dinamik segmentler", en: "Self-updating dynamic segments" },
      { tr: "Liste temizliği ve etkin/pasif tespiti", en: "List hygiene and active/lapsed detection" },
    ],
    reverse: true,
  },
  {
    eyebrow: { tr: "Analitik", en: "Analytics" },
    title: { tr: "Açılmanın ötesinde: gerçek gelir", en: "Beyond opens: real revenue" },
    body: { tr: "Her kampanyanın getirdiği geliri e-ticaret senkronuyla gör. Bağlantı ısı haritaları, huni analizi ve kohort raporlarıyla neyin işe yaradığını tam olarak bil.", en: "See the revenue each campaign drives via your e-commerce sync. Link heatmaps, funnel analysis and cohort reports tell you exactly what works." },
    points: [
      { tr: "Kampanya başına gelir takibi", en: "Per-campaign revenue tracking" },
      { tr: "Bağlantı ısı haritaları ve huni", en: "Link heatmaps and conversion funnel" },
      { tr: "CSV dışa aktarım ve webhook'lar", en: "CSV export and webhooks" },
    ],
  },
];

/* Integration strip (matches app.config integrations). */
const INTEGRATIONS: { name: string; glyph: "send" | "db" | "store"; role: L }[] = [
  { name: "Resend", glyph: "send", role: { tr: "E-posta gönderimi", en: "Email delivery" } },
  { name: "Supabase", glyph: "db", role: { tr: "Veritabanı & auth", en: "Database & auth" } },
  { name: "Shopify", glyph: "store", role: { tr: "E-ticaret senkronu", en: "E-commerce sync" } },
];

export default function LandingPage() {
  const { t, lang } = useLang();
  const m = appConfig.marketing;
  const tt = (v: L) => v[lang];

  const sectionCopy = {
    demoTitle: { tr: "Bir e-postayı kur, gönder, sonuçları izle", en: "Build an email, send it, watch the results" } as L,
    demoSub: { tr: "Blokları aç-kapat, bir segment seç ve gönder'e bas — açılma ve tıklama sayaçları canlı yükselir. Anahtar gerekmez.", en: "Toggle blocks, pick a segment and hit send — the open and click counters animate up live. No keys required." } as L,
    featuresTitle: { tr: "Liste büyütmek için ihtiyacın olan her şey", en: "Everything you need to grow your list" } as L,
    featuresSub: { tr: "Tasarımcıdan otomasyona, segmentten gelire kadar tek panel.", en: "From the builder to automations to segments to revenue, in one panel." } as L,
    howTitle: { tr: "Dört adımda gelir", en: "Revenue in four steps" } as L,
    howSub: { tr: "Listeni büyüt, akışını kur, otomatikleştir, ölç. Callypso Engage aradaki her şeyi halleder.", en: "Grow, build, automate, analyze. Callypso Engage handles everything in between." } as L,
    autoTitle: { tr: "Uyurken çalışan otomasyonlar", en: "Automations that work while you sleep" } as L,
    autoSub: { tr: "Kanal bağımsız akış kurucuyla tetikleyici, e-posta, SMS, bekleme ve koşul adımlarını bir araya getir. Bir kez kur, sürekli kazan.", en: "With the channel-agnostic flow builder, chain triggers, email, SMS, waits and conditions. Set it once, earn forever." } as L,
    compareTitle: { tr: "Neden Callypso Engage?", en: "Why Callypso Engage?" } as L,
    compareSub: { tr: "Elle gönderim ve eski platformlarla karşılaştır.", en: "Compared to manual sending and legacy platforms." } as L,
    testimonialsTitle: { tr: "Markalar Callypso Engage'i seviyor", en: "Brands love Callypso Engage" } as L,
    testimonialsSub: { tr: "Retention ile büyüyen e-ticaret markalarından.", en: "From e-commerce brands growing with retention." } as L,
    pricingTitle: { tr: "Abone sayına göre basit fiyatlandırma", en: "Simple pricing by subscriber count" } as L,
    pricingSub: { tr: "Ücretsiz başla. Listen büyüdükçe yükselt.", en: "Start free. Upgrade as your list grows." } as L,
    popular: { tr: "En popüler", en: "Most popular" } as L,
    faqTitle: { tr: "Sıkça sorulanlar", en: "Frequently asked" } as L,
    faqSub: { tr: "Cevabını bulamadın mı? Ekibimize yaz.", en: "Can't find an answer? Reach our team." } as L,
    ctaTitle: { tr: "İlk kampanyanı bugün gönder", en: "Send your first campaign today" } as L,
    ctaSub: { tr: "Anahtarsız demo modda aç, hazır olunca Resend ve Shopify'ı bağla.", en: "Open the keyless demo, then wire Resend and Shopify when you're ready." } as L,
  };

  return (
    <>
      {/* ── HERO ──────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10" style={{ background: "var(--grad-hero)" }} aria-hidden />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          {/* Left copy */}
          <div className="stagger">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-pill">
              <span className="h-1.5 w-1.5 rounded-full bg-primary pulse-dot" />
              {t(m.badge)}
            </span>
            <h1 className="mt-5 max-w-xl font-display text-[40px] font-extrabold leading-[1.03] tracking-[-0.03em] sm:text-[56px]">
              {t(m.heroTitle)}{" "}
              <span className="bg-gradient-to-br from-[oklch(62%_0.16_272)] to-[oklch(52%_0.18_302)] bg-clip-text text-transparent">
                {t(m.heroAccent)}
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted-foreground">{t(m.heroSubtitle)}</p>

            <ul className="mt-6 space-y-2.5">
              {HERO_BENEFITS.map((b) => (
                <li key={tt(b)} className="flex items-start gap-2.5 text-[15px]">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-success/12 text-success">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {tt(b)}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-[15px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                {t(m.heroCtaPrimary)} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-[15px] font-semibold text-foreground shadow-pill transition-colors hover:bg-muted"
              >
                {t(m.heroCtaSecondary)}
              </Link>
            </div>

            <p className="mt-4 text-xs text-muted-foreground">
              {lang === "tr" ? "Kredi kartı gerekmez · Anahtarsız demo · 5 dakikada kurulum" : "No credit card · Keyless demo · 5-minute setup"}
            </p>
          </div>

          {/* Right floating product preview (a campaign card + open/click stats) */}
          <div className="relative animate-float-up lg:pl-4">
            <div className="absolute -left-6 -top-6 -z-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl drift" aria-hidden />
            <div className="absolute -bottom-8 -right-4 -z-10 h-44 w-44 rounded-full bg-[oklch(58%_0.18_305)]/10 blur-3xl" aria-hidden />
            <ProductPreview />
          </div>
        </div>

        {/* Trusted-by row (inline-SVG company marks) */}
        <div className="border-y border-border bg-card/50">
          <div className="mx-auto max-w-6xl px-5 py-6">
            <p className="text-center text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
              {lang === "tr" ? "Büyüyen markalar ve yaratıcılar tarafından kullanılıyor" : "Used by growing brands and creators"}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-12">
              {TRUSTED.map((c) => (
                <CompanyMark key={c} name={c} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS BAND ────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border shadow-soft sm:grid-cols-4">
          {m.stats.map((s) => (
            <div key={s.value} className="bg-card px-5 py-8 text-center">
              <p className="font-display text-3xl font-extrabold tracking-tight">{s.value}</p>
              <p className="mt-1.5 text-xs text-muted-foreground">{t(s.label)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── INTERACTIVE DEMO ──────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1fr]">
          <div>
            <p className="label-mono text-primary">{lang === "tr" ? "Canlı demo" : "Live demo"}</p>
            <h2 className="mt-2 max-w-md font-display text-3xl font-bold tracking-tight sm:text-4xl">{tt(sectionCopy.demoTitle)}</h2>
            <p className="mt-3 max-w-md text-muted-foreground">{tt(sectionCopy.demoSub)}</p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {m.stats.slice(0, 3).map((s) => (
                <div key={s.value} className="rounded-xl border border-border bg-card p-3 shadow-soft">
                  <p className="tnum text-xl font-bold leading-none">{s.value}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{t(s.label)}</p>
                </div>
              ))}
            </div>
            <ul className="mt-6 space-y-2.5">
              {[
                { tr: "Blokları aç-kapat — başlık, görsel, buton", en: "Toggle blocks — headline, image, button" },
                { tr: "Bir segment seç ve kaç kişiye gittiğini gör", en: "Pick a segment and see who it reaches" },
                { tr: "Gönder'e bas, sayaçlar canlı animasyonla yükselsin", en: "Hit send, watch the counters animate live" },
              ].map((p) => (
                <li key={p.en} className="flex items-start gap-2.5 text-[14.5px]">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                    <Check className="h-3 w-3" strokeWidth={3} />
                  </span>
                  {lang === "tr" ? p.tr : p.en}
                </li>
              ))}
            </ul>
          </div>
          {/* The interactive mini email builder → send → animated counters. */}
          <FlowDemo />
        </div>
      </section>

      {/* ── FEATURES ──────────────────────────────────────────────── */}
      <section id="features" className="border-t border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{tt(sectionCopy.featuresTitle)}</h2>
            <p className="mt-3 text-muted-foreground">{tt(sectionCopy.featuresSub)}</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {m.features.map((f) => (
              <div key={tt(f.title)} className="group rounded-2xl border border-border bg-card p-6 shadow-soft transition-shadow hover:shadow-pop">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon name={f.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold tracking-tight">{t(f.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t(f.body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── DEEP-DIVE FEATURE BLOCKS ──────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            {lang === "tr" ? "Tasarımdan gelire kadar tek yer" : "From design to revenue, in one place"}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {lang === "tr"
              ? "Üç katman, tek panel: tasarla, segmentle, ölç."
              : "Three layers, one panel: design, segment, measure."}
          </p>
        </div>
        <div className="mt-14 space-y-16">
          {DEEP_DIVE.map((d, idx) => (
            <div
              key={tt(d.title)}
              className={cn("grid items-center gap-10 lg:grid-cols-2", d.reverse && "lg:[&>*:first-child]:order-2")}
            >
              <div>
                <p className="label-mono text-primary">{tt(d.eyebrow)}</p>
                <h3 className="mt-2 max-w-md font-display text-2xl font-bold tracking-tight sm:text-3xl">{tt(d.title)}</h3>
                <p className="mt-3 max-w-md text-muted-foreground">{tt(d.body)}</p>
                <ul className="mt-5 space-y-2.5">
                  {d.points.map((p) => (
                    <li key={tt(p)} className="flex items-start gap-2.5 text-[15px]">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {tt(p)}
                    </li>
                  ))}
                </ul>
              </div>
              {/* an illustrative panel per block */}
              <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                {idx === 0 && (
                  <div className="mx-auto max-w-[300px] space-y-2.5 rounded-xl border border-border bg-card p-4 shadow-soft">
                    <span className="grid h-7 w-7 place-items-center rounded-md text-white" style={{ backgroundImage: "var(--grad-brand)" }}>
                      <Mail className="h-3.5 w-3.5" />
                    </span>
                    <div className="rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 px-3 py-4 text-center">
                      <p className="text-[13px] font-bold">{lang === "tr" ? "Yaz Koleksiyonu" : "The Summer Edit"}</p>
                    </div>
                    <div className="space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-border" />
                      <div className="h-1.5 w-5/6 rounded-full bg-border" />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                      {[0, 1, 2].map((i) => (
                        <div key={i} className="space-y-1">
                          <div className="aspect-square rounded-md bg-muted" />
                          <div className="h-1 w-full rounded-full bg-border" />
                        </div>
                      ))}
                    </div>
                    <div className="flex justify-center pt-0.5">
                      <span className="rounded-md bg-primary px-3 py-1.5 text-[11px] font-semibold text-primary-foreground">
                        {lang === "tr" ? "Koleksiyonu gör" : "Shop the edit"}
                      </span>
                    </div>
                  </div>
                )}
                {idx === 1 && (
                  <div className="space-y-3">
                    {[
                      { c: "var(--seg-3)", l: lang === "tr" ? "Etkin (90g)" : "Engaged (90d)", v: "34,820" },
                      { c: "var(--seg-2)", l: lang === "tr" ? "Yüksek harcayan" : "High spenders", v: "4,210" },
                      { c: "var(--seg-1)", l: lang === "tr" ? "Hiç almadı" : "Never purchased", v: "9,640" },
                      { c: "var(--seg-4)", l: lang === "tr" ? "Pasif (180g)" : "Lapsed (180d)", v: "5,440" },
                    ].map((r) => (
                      <div key={r.l} className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: r.c }} />
                        <span className="flex-1 text-[13px] font-medium">{r.l}</span>
                        <span className="tnum text-[13px] font-semibold">{r.v}</span>
                      </div>
                    ))}
                  </div>
                )}
                {idx === 2 && (
                  <div className="space-y-2.5">
                    {[
                      { name: lang === "tr" ? "Flaş indirim" : "Flash sale", rev: "$22,140", ok: true },
                      { name: lang === "tr" ? "Ürün lansmanı" : "Product launch", rev: "$17,600", ok: true },
                      { name: lang === "tr" ? "Haziran bülteni" : "June newsletter", rev: "$14,820", ok: true },
                    ].map((r) => (
                      <div key={r.name} className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3 text-[13px]">
                        <span className="grid h-7 w-7 place-items-center rounded-lg bg-primary/10 text-primary">
                          <Mail className="h-3.5 w-3.5" />
                        </span>
                        <span className="flex-1 font-medium">{r.name}</span>
                        <span className="tnum font-semibold text-success">{r.rev}</span>
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-success/12 text-success">
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────── */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{tt(sectionCopy.howTitle)}</h2>
          <p className="mt-3 text-muted-foreground">{tt(sectionCopy.howSub)}</p>
        </div>
        <div className="relative mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {HOW_STEPS.map((s, i) => (
            <div key={s.n} className="relative rounded-2xl border border-border bg-card p-6 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>
                <span className="font-display text-3xl font-extrabold text-primary/15">{s.n}</span>
              </div>
              <h3 className="mt-4 font-semibold tracking-tight">{tt(s.title)}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{tt(s.body)}</p>
              {i < HOW_STEPS.length - 1 && (
                <span className="absolute -right-3 top-1/2 z-10 hidden h-6 w-6 -translate-y-1/2 place-items-center rounded-full border border-border bg-card text-muted-foreground lg:grid">
                  <ArrowRight className="h-3 w-3" />
                </span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── USE CASES ─────────────────────────────────────────────── */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {lang === "tr" ? "Callypso Engage kimler için?" : "Who Callypso Engage is for"}
            </h2>
            <p className="mt-3 text-muted-foreground">
              {lang === "tr"
                ? "E-postayla büyüyen her ekip için bir akış."
                : "A flow for every team that grows with email."}
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {USE_CASES.map((u) => (
              <div key={tt(u.title)} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon name={u.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold tracking-tight">{tt(u.title)}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{tt(u.body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AUTOMATIONS DEEP-DIVE ─────────────────────────────────── */}
      <section className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.25fr]">
            <div className="lg:sticky lg:top-24">
              <p className="label-mono text-primary">{lang === "tr" ? "Otomasyonlar" : "Automations"}</p>
              <h2 className="mt-2 max-w-md font-display text-3xl font-bold tracking-tight sm:text-4xl">{tt(sectionCopy.autoTitle)}</h2>
              <p className="mt-3 max-w-md text-muted-foreground">{tt(sectionCopy.autoSub)}</p>
              <ul className="mt-6 space-y-2.5">
                {[
                  { icon: Sparkles, tr: "Hazır şablonlardan başla, sonra özelleştir", en: "Start from templates, then customize" },
                  { icon: GitBranch, tr: "Koşullar ve dallanmayla yolları ayır", en: "Split paths with conditions and branching" },
                  { icon: Clock, tr: "Zamanlama ve bekleme adımlarını sürükle", en: "Drag in timing and wait steps" },
                ].map((p) => {
                  const I = p.icon;
                  return (
                    <li key={p.en} className="flex items-start gap-2.5 text-[15px]">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                        <I className="h-3 w-3" />
                      </span>
                      {lang === "tr" ? p.tr : p.en}
                    </li>
                  );
                })}
              </ul>
              <Link
                href="/signup"
                className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
              >
                {lang === "tr" ? "Bir akış kur" : "Build a flow"} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* The flow cards: each a horizontal step rail. */}
            <div className="space-y-5">
              {AUTO_FLOWS.map((flow) => {
                const I = flow.icon;
                return (
                  <div key={tt(flow.name)} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <I className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-semibold tracking-tight">{tt(flow.name)}</p>
                        <p className="text-xs text-muted-foreground">{tt(flow.trigger)}</p>
                      </div>
                      <span className="ml-auto rounded-full bg-success/10 px-2.5 py-1 text-[11px] font-semibold text-success">
                        {tt(flow.result)}
                      </span>
                    </div>
                    {/* step rail */}
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      {flow.steps.map((step, si) => (
                        <div key={si} className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1.5 text-[11.5px] font-medium">
                            <span className="h-1.5 w-1.5 rounded-full" style={{ background: STEP_DOT[step.kind] }} />
                            {tt(step.label)}
                          </span>
                          {si < flow.steps.length - 1 && <span className="h-px w-3 bg-border" />}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── DELIVERABILITY + INTEGRATIONS ─────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="label-mono text-primary">{lang === "tr" ? "Teslim edilebilirlik" : "Deliverability"}</p>
            <h2 className="mt-2 max-w-md font-display text-3xl font-bold tracking-tight sm:text-4xl">
              {lang === "tr" ? "Spam'a değil, gelen kutusuna" : "Land in the inbox, not in spam"}
            </h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              {lang === "tr"
                ? "SPF, DKIM ve DMARC kurulum rehberi, liste temizliği ve sağlayıcı bazlı itibar paneliyle e-postaların görülmesi gereken yere ulaşır."
                : "With SPF, DKIM and DMARC setup guidance, list hygiene and a provider reputation panel, your emails reach where they should."}
            </p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { v: "98.7%", l: lang === "tr" ? "teslim skoru" : "delivery score", c: "var(--color-chip-deliver)" },
                { v: "96.4%", l: lang === "tr" ? "gelen kutusu" : "inbox rate", c: "var(--color-chip-open)" },
                { v: "0.6%", l: lang === "tr" ? "spam" : "spam rate", c: "var(--color-chip-unsub)" },
              ].map((s) => (
                <div key={s.l} className="rounded-xl border border-border bg-card p-3 shadow-soft">
                  <span className="mb-1 block h-1.5 w-1.5 rounded-full" style={{ background: s.c }} />
                  <p className="tnum text-xl font-bold leading-none">{s.v}</p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{s.l}</p>
                </div>
              ))}
            </div>
          </div>
          {/* DNS checks panel */}
          <div className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <p className="label-mono mb-3 text-muted-foreground">{lang === "tr" ? "Alan adı sağlığı" : "Domain health"}</p>
            <div className="space-y-2">
              {[
                { key: "spf", label: { tr: "SPF kaydı", en: "SPF record" } as L, ok: true },
                { key: "dkim", label: { tr: "DKIM imzası", en: "DKIM signing" } as L, ok: true },
                { key: "dmarc", label: { tr: "DMARC politikası", en: "DMARC policy" } as L, ok: true },
                { key: "warmup", label: { tr: "IP ısınması", en: "IP warm-up" } as L, ok: false },
              ].map((c) => (
                <div key={c.key} className="flex items-center gap-2.5 rounded-lg border border-border bg-muted/30 px-3 py-2 text-[13px]">
                  <span className={cn("grid h-5 w-5 place-items-center rounded-full", c.ok ? "bg-success/12 text-success" : "bg-warning/15 text-warning-foreground")}>
                    {c.ok ? <Check className="h-3 w-3" strokeWidth={3} /> : <Clock className="h-3 w-3" />}
                  </span>
                  <span className="font-medium">{tt(c.label)}</span>
                  <span className="ml-auto label-mono text-muted-foreground">{c.key}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Integrations strip */}
        <div className="mt-16">
          <div className="mx-auto max-w-2xl text-center">
            <h3 className="font-display text-2xl font-bold tracking-tight">
              {lang === "tr" ? "Sevdiğin araçlarla çalışır" : "Works with the tools you love"}
            </h3>
            <p className="mt-2 text-muted-foreground">
              {lang === "tr"
                ? "Resend, Supabase ve Shopify'ı dakikalar içinde bağla."
                : "Wire Resend, Supabase and Shopify in minutes."}
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {INTEGRATIONS.map((it) => (
              <div key={it.name} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
                <IntegrationGlyph glyph={it.glyph} />
                <div className="min-w-0">
                  <p className="font-semibold tracking-tight">{it.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{tt(it.role)}</p>
                </div>
                <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-semibold text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  {lang === "tr" ? "Hazır" : "Ready"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMPARISON TABLE ──────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{tt(sectionCopy.compareTitle)}</h2>
          <p className="mt-3 text-muted-foreground">{tt(sectionCopy.compareSub)}</p>
        </div>
        <div className="mt-12 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-5 py-4 text-left font-medium text-muted-foreground"></th>
                  <th className="px-5 py-4 text-center font-medium text-muted-foreground">{lang === "tr" ? "Elle" : "Manual"}</th>
                  <th className="px-5 py-4 text-center font-medium text-muted-foreground">Mailchimp</th>
                  <th className="bg-primary/[0.04] px-5 py-4 text-center">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
                      <Mail className="h-4 w-4" />
                      {appConfig.name}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((row, i) => (
                  <tr key={tt(row.feature)} className={cn("border-b border-border/60 last:border-0", i % 2 === 1 && "bg-muted/20")}>
                    <td className="px-5 py-3.5 font-medium">{tt(row.feature)}</td>
                    <CompareCell value={row.manual} lang={lang} />
                    <CompareCell value={row.mailchimp} lang={lang} />
                    <CompareCell value={row.callypso} lang={lang} highlight />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────────── */}
      <section className="border-t border-border bg-muted/30">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{tt(sectionCopy.testimonialsTitle)}</h2>
            <p className="mt-3 text-muted-foreground">{tt(sectionCopy.testimonialsSub)}</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TESTIMONIALS.map((tm) => (
              <figure key={tm.name} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-soft">
                <Quote className="h-5 w-5 text-primary/30" />
                <blockquote className="mt-3 flex-1 text-[14.5px] leading-relaxed text-foreground/90">
                  {tt(tm.quote)}
                </blockquote>
                <div className="mt-5 flex items-center gap-3 border-t border-border pt-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-xs font-bold text-white" style={{ backgroundImage: "var(--grad-brand)" }}>
                    {tm.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <figcaption className="text-sm font-semibold leading-tight">{tm.name}</figcaption>
                    <p className="truncate text-xs text-muted-foreground">{tt(tm.role)}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-success/10 px-2 py-1 text-[11px] font-semibold text-success">{tt(tm.metric)}</span>
                </div>
              </figure>
            ))}
          </div>
          <div className="mt-8 flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-warning text-warning" />
            ))}
            <span className="ml-2">{lang === "tr" ? "4.9/5 · 2.400+ marka" : "4.9/5 · 2,400+ brands"}</span>
          </div>
        </div>
      </section>

      {/* ── PRICING ───────────────────────────────────────────────── */}
      <section id="pricing" className="mx-auto max-w-6xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{tt(sectionCopy.pricingTitle)}</h2>
          <p className="mt-3 text-muted-foreground">{tt(sectionCopy.pricingSub)}</p>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {m.pricing.map((tier) => (
            <div
              key={tier.name}
              className={cn(
                "flex flex-col rounded-2xl border bg-card p-7 shadow-soft",
                tier.featured ? "border-primary/40 shadow-pop ring-1 ring-primary/20" : "border-border",
              )}
            >
              {tier.featured && (
                <span className="mb-3 inline-flex w-fit items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                  <Star className="h-3 w-3 fill-current" />
                  {tt(sectionCopy.popular)}
                </span>
              )}
              <h3 className="font-semibold tracking-tight">{tier.name}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="font-display text-4xl font-extrabold tracking-tight">{tier.price}</span>
                {tier.period && <span className="text-sm text-muted-foreground">{t(tier.period)}</span>}
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">{t(tier.tagline)}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {tier.features.map((f) => (
                  <li key={t(f)} className="flex items-start gap-2.5">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-success/12 text-success">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                    {t(f)}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={cn(
                  "mt-7 inline-flex h-11 items-center justify-center rounded-xl text-sm font-semibold transition-all",
                  tier.featured
                    ? "bg-primary text-primary-foreground shadow-sm hover:opacity-90"
                    : "border border-border bg-card text-foreground hover:bg-muted",
                )}
              >
                {t(tier.cta)}
              </Link>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {lang === "tr"
            ? "Tüm planlar sürükle-bırak tasarımcı, segmentler ve teslim edilebilirlik panelini içerir."
            : "All plans include the drag-and-drop builder, segments and the deliverability panel."}
        </p>
      </section>

      {/* ── FAQ ───────────────────────────────────────────────────── */}
      <section id="faq" className="border-t border-border bg-muted/30">
        <div className="mx-auto max-w-3xl px-5 py-20">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{tt(sectionCopy.faqTitle)}</h2>
            <p className="mt-3 text-muted-foreground">{tt(sectionCopy.faqSub)}</p>
          </div>
          <div className="mt-10 space-y-3">
            {m.faq.map((f) => (
              <details key={t(f.q)} className="group rounded-xl border border-border bg-card px-5 py-4 shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {t(f.q)}
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors group-open:border-primary group-open:bg-primary group-open:text-primary-foreground">
                    <Plus className="h-3.5 w-3.5 group-open:hidden" />
                    <Minus className="hidden h-3.5 w-3.5 group-open:block" />
                  </span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(f.a)}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ─────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-5 py-24">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-8 py-16 text-center shadow-pop">
          <div className="pointer-events-none absolute inset-0 -z-10" style={{ background: "var(--grad-hero)" }} aria-hidden />
          <span className="pointer-events-none absolute -left-10 top-0 -z-10 h-48 w-48 rounded-full bg-primary/10 blur-3xl drift" aria-hidden />
          <div className="mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-pill">
            <Mail className="h-3.5 w-3.5 text-primary" />
            <span>{lang === "tr" ? "Demo modda hazır · anahtar gerekmez" : "Ready in demo mode · no keys needed"}</span>
          </div>
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{tt(sectionCopy.ctaTitle)}</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">{tt(sectionCopy.ctaSub)}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/signup"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-[15px] font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              {t(m.heroCtaPrimary)} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-border bg-card px-7 text-[15px] font-semibold text-foreground shadow-pill transition-colors hover:bg-muted"
            >
              {t(m.heroCtaSecondary)}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

/* ── Inline-SVG integration glyph (no external logos) ──────────────────────── */
function IntegrationGlyph({ glyph }: { glyph: "send" | "db" | "store" }) {
  const bg =
    glyph === "send" ? "var(--color-primary)" : glyph === "db" ? "var(--color-success)" : "var(--color-chip-click)";
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: bg }}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        {glyph === "send" && <path d="M22 2 L11 13 M22 2 L15 22 L11 13 L2 9 Z" />}
        {glyph === "db" && <path d="M4 6 c0 -1.7 3.6 -3 8 -3 s8 1.3 8 3 v12 c0 1.7 -3.6 3 -8 3 s-8 -1.3 -8 -3 z M4 6 c0 1.7 3.6 3 8 3 s8 -1.3 8 -3 M4 12 c0 1.7 3.6 3 8 3 s8 -1.3 8 -3" />}
        {glyph === "store" && <path d="M3 9 L4 4 H20 L21 9 M3 9 H21 M3 9 V20 H21 V9 M9 20 V13 H15 V20" />}
      </svg>
    </span>
  );
}

/* ── A single comparison-table cell: boolean → check/dash, else label ──────── */
function CompareCell({
  value,
  lang,
  highlight = false,
}: {
  value: boolean | L | string;
  lang: "tr" | "en";
  highlight?: boolean;
}) {
  const text = typeof value === "string" ? value : typeof value === "object" ? value[lang] : null;
  return (
    <td className={cn("px-5 py-3.5 text-center", highlight && "bg-primary/[0.04]")}>
      {typeof value === "boolean" ? (
        value ? (
          <span className={cn("mx-auto grid h-5 w-5 place-items-center rounded-full", highlight ? "bg-primary text-primary-foreground" : "bg-success/12 text-success")}>
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        ) : (
          <span className="mx-auto grid h-5 w-5 place-items-center rounded-full bg-muted text-muted-foreground">
            <Minus className="h-3 w-3" />
          </span>
        )
      ) : (
        <span className={cn("text-[13px] font-medium", highlight ? "text-primary" : "text-muted-foreground")}>{text}</span>
      )}
    </td>
  );
}
