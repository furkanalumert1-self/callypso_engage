import { cn } from "@/lib/utils";
import appConfig from "@/app.config";

/**
 * Callypso Engage brand mark — a deep-navy badge with a cyan "engagement
 * pulse" (a signal ping rippling out, the retention/engagement motif) in an
 * inline SVG. No external image. The wordmark splits two-tone: "Callypso" in
 * the foreground color, "Engage" in the brand cyan — matching the badge.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden
      fill="none"
    >
      <defs>
        <linearGradient id="callypso-mark" x1="4" y1="3" x2="28" y2="29" gradientUnits="userSpaceOnUse">
          <stop stopColor="oklch(32% 0.08 258)" />
          <stop offset="1" stopColor="oklch(20% 0.05 264)" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#callypso-mark)" />
      {/* engagement pulse — concentric rings rippling from a live core */}
      <circle cx="16" cy="16" r="2.6" fill="oklch(78% 0.16 205)" />
      <circle cx="16" cy="16" r="7" stroke="oklch(78% 0.16 205)" strokeOpacity="0.55" strokeWidth="1.6" />
      <circle cx="16" cy="16" r="11.5" stroke="oklch(78% 0.16 205)" strokeOpacity="0.22" strokeWidth="1.6" />
    </svg>
  );
}

export function Logo({
  className,
  withWordmark = true,
  withChevron = false,
  onDark = false,
}: {
  className?: string;
  withWordmark?: boolean;
  /** Render a small chevron after the wordmark (matches the sidebar header). */
  withChevron?: boolean;
  /** Use light wordmark on a dark surface (e.g. the auth brand panel). */
  onDark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-8 w-8 shadow-pill" />
      {withWordmark && (
        <span className="inline-flex items-center gap-1.5">
          <span
            className={cn(
              "font-display text-[18px] font-bold tracking-[-0.02em]",
              onDark ? "text-white" : "text-foreground",
            )}
          >
            {appConfig.name.replace(/\s*Engage\s*$/i, "")}
            <span className="text-[oklch(58%_0.14_205)]"> Engage</span>
          </span>
          {withChevron && (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-muted-foreground" aria-hidden>
              <path d="M5 6l3 3 3-3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          )}
        </span>
      )}
    </span>
  );
}
