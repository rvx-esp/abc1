import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { cn, sanitizeUrl } from "@/lib/utils";
import { parseTopBarConfig, type TopBarConfig } from "@/lib/top-bar";

interface TopAnnouncementProps {
  data: {
    topBarText: string | null;
    topBarLink: string | null;
    topBarActive: boolean;
  } | null;
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
      <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.5H7.7v3.2h2.7V22h3.1Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5" aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YoutubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
      <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 0 0 2.4 7.2 28.4 28.4 0 0 0 2 12a28.4 28.4 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28.4 28.4 0 0 0 22 12a28.4 28.4 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.73-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.86.09-.67.35-1.12.64-1.38-2.22-.26-4.55-1.14-4.55-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.28 2.75 1.05a9.3 9.3 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

interface TopBarBannerProps {
  config: TopBarConfig;
  preview?: boolean;
}

/**
 * Shared top-bar renderer used on both the public storefront and the Admin
 * Appearance live preview so what admins configure matches production 1:1.
 */
export function TopBarBanner({ config, preview = false }: TopBarBannerProps) {
  const visibilityClass = preview
    ? config.showOnMobile
      ? "block"
      : "hidden sm:block"
    : config.showOnMobile
      ? "block"
      : "hidden lg:block";

  const bgStyle = { backgroundColor: config.bgColor || "#1C1F29" };
  const safeCenterHref = config.centerLink ? sanitizeUrl(config.centerLink) : "";

  const socialEntries = [
    { key: "facebook", label: "Facebook", href: config.social.facebook, Icon: FacebookIcon },
    { key: "instagram", label: "Instagram", href: config.social.instagram, Icon: InstagramIcon },
    { key: "youtube", label: "YouTube", href: config.social.youtube, Icon: YoutubeIcon },
    { key: "github", label: "GitHub", href: config.social.github, Icon: GithubIcon },
  ].filter((item): item is typeof item & { href: string } => Boolean(item.href?.trim()));

  if (config.mode === "marquee") {
    const marqueeSegments: string[] = [];
    if (config.centerText.trim()) marqueeSegments.push(config.centerText.trim());
    if (config.phone.trim()) marqueeSegments.push(`HOT LINE: ${config.phone.trim()}`);
    if (config.email.trim()) marqueeSegments.push(`EMAIL: ${config.email.trim()}`);

    if (marqueeSegments.length === 0) return null;

    const singleLoop = marqueeSegments.join("  •  ");
    const items = Array.from({ length: 6 }, (_, i) => i);

    const content = (
      <div className="flex whitespace-nowrap animate-top-ticker group-hover/topbar:[animation-play-state:paused]">
        {items.map((idx) => (
          <span
            key={idx}
            className="inline-flex items-center gap-6 mx-3 text-[11px] font-medium uppercase tracking-wider text-white/90"
          >
            <span>{singleLoop}</span>
            <span className="text-white/40" aria-hidden="true">
              •
            </span>
          </span>
        ))}
      </div>
    );

    return (
      <div
        style={bgStyle}
        className={cn(
          visibilityClass,
          "w-full h-9 overflow-hidden text-white relative z-40 group/topbar border-b border-white/10",
        )}
      >
        {safeCenterHref && safeCenterHref !== "#" ? (
          <Link
            href={safeCenterHref}
            className="h-full flex items-center hover:text-white transition-colors"
          >
            {content}
          </Link>
        ) : (
          <div className="h-full flex items-center">{content}</div>
        )}
      </div>
    );
  }

  if (config.mode === "announcement") {
    if (!config.centerText.trim()) return null;

    return (
      <div
        style={bgStyle}
        className={cn(
          visibilityClass,
          "w-full text-white text-[11px] sm:text-xs font-medium tracking-wide text-center py-2.5 px-4 relative z-40",
        )}
      >
        <div className="max-w-[1440px] mx-auto break-words leading-relaxed">
          <span className="text-white/90">{config.centerText}</span>
          {safeCenterHref && safeCenterHref !== "#" && (
            <>
              {" — "}
              <Link
                href={safeCenterHref}
                className="inline-block text-white/75 border-b border-white/40 pb-0.5 hover:text-white hover:border-white transition-colors uppercase text-[11px] tracking-wider font-semibold"
              >
                {config.centerLinkLabel || "Shop Now"}
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  // Default: "utility" mode (matches techdiversitybd.com's 40px dark top utility bar)
  const hasLeft = Boolean(config.phone.trim() || config.email.trim());
  const hasRight = socialEntries.length > 0 || config.navLinks.length > 0;

  if (!hasLeft && !hasRight) return null;

  return (
    <div
      style={bgStyle}
      className={cn(
        visibilityClass,
        "w-full text-white/85 text-[11px] font-normal uppercase tracking-wider relative z-40",
      )}
    >
      <div
        className={cn(
          "max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-between gap-4",
          config.showOnMobile ? "min-h-10 py-1.5 lg:py-0 lg:h-10 flex-wrap lg:flex-nowrap" : "h-10",
        )}
      >
        {/* Left: Phone + Email */}
        <div className="flex items-center gap-4 sm:gap-5 min-w-0 flex-wrap">
          {config.phone.trim() && (
            <a
              href={`tel:${config.phone.replace(/[^+\d]/g, "")}`}
              className="inline-flex items-center gap-1.5 text-white/85 hover:text-white transition-colors whitespace-nowrap"
            >
              <Phone size={13} className="shrink-0 opacity-90" />
              <span>{config.phone}</span>
            </a>
          )}
          {config.email.trim() && (
            <a
              href={`mailto:${config.email.trim()}`}
              className="inline-flex items-center gap-1.5 text-white/85 hover:text-white transition-colors whitespace-nowrap"
            >
              <Mail size={13} className="shrink-0 opacity-90" />
              <span>{config.email}</span>
            </a>
          )}
        </div>

        {/* Right: Social Icons + Bordered Quick Links */}
        {hasRight && (
          <div
            className={cn(
              "flex items-center border-r border-white/20 shrink-0",
              config.showOnMobile ? "h-7 lg:h-full" : "h-full",
            )}
          >
            {socialEntries.length > 0 && (
              <div className="h-full flex items-center gap-3 px-3 border-l border-white/20">
                {socialEntries.map(({ key, label, href, Icon }) => (
                  <a
                    key={key}
                    href={sanitizeUrl(href)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="text-white/80 hover:text-white transition-colors"
                  >
                    <Icon />
                  </a>
                ))}
              </div>
            )}

            {config.navLinks.map((item, idx) => (
              <Link
                key={`${item.label}-${idx}`}
                href={sanitizeUrl(item.href)}
                className="h-full flex items-center px-3.5 border-l border-white/20 text-white/85 hover:text-white hover:bg-white/5 transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TopAnnouncement({ data }: TopAnnouncementProps) {
  if (!data || !data.topBarActive) return null;

  const config = parseTopBarConfig(data.topBarText, data.topBarLink);
  return <TopBarBanner config={config} />;
}
