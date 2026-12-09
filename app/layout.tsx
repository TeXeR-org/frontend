import "@/app/globals.css";
import Script from "next/script";
import { Metadata, Viewport } from "next";
import { siteConfig } from "@/config/site";
import { fontSans, fontMono } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/components/essential/layout/ThemeProvider";
import { SiteFooter } from "@/components/essential/layout/SiteFooter";
import { SiteHeader } from "@/components/essential/layout/SiteHeader";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/auth-context";
import { motionBootScript } from "@/lib/appearance";
import { RADIUS_STORAGE_KEY, serializeAppearanceScript, serializeEarlierSettings } from "@razzui/ui/lib/themes";
import { MotionProvider } from "@/components/essential/layout/MotionProvider";
import { RecordingGate } from "@/components/essential/site/SessionRecorder";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f2f2" },
    { media: "(prefers-color-scheme: dark)", color: "#141414" },
  ],
};

export const metadata: Metadata = {
  // Relative addresses in any page's metadata (canonical links, Open Graph images) resolve against the public site, never the server's own address.
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "LaTeX",
    "LaTeX editor",
    "Collaborative LaTeX",
    "Track changes",
    "Overleaf alternative",
    "TikZ",
  ],
  authors: [
    {
      name: "TeXeR",
      url: "https://texer.org",
    },
  ],
  creator: "TeXeR",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

/** Umami's tracker: the script and the site's id (next.config.mjs requires both or neither). It reports to the host it is served from. The recorder, for the public pages only, is RecordingGate's. */
const UMAMI = {
  script: process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL?.trim() || "",
  websiteId: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim() || "",
};

/* TeXeR's corners: an 8px leaf radius, as Axya's, kept as the kit's stored radius. It is written once (versioned by texer-corners), before the kit's own pre-paint script reads it, so a reader who later picks another radius keeps theirs. Without storage (a private window that refuses it), the radius goes straight onto the root after the kit's script. */
const TEXER_RADIUS = 8;
const TEXER_CORNERS = "1";
const texerAppearance = `try{var s=localStorage;if(s.getItem("texer-corners")!=="${TEXER_CORNERS}"){s.setItem(${JSON.stringify(RADIUS_STORAGE_KEY)},"${TEXER_RADIUS}");s.setItem("texer-corners","${TEXER_CORNERS}")}}catch(e){}`;
const texerFallback = `try{localStorage.getItem("x")}catch(e){document.documentElement.style.setProperty("--radius","${TEXER_RADIUS}px")}`;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <>
      <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
        <head>
          <meta name="darkreader-lock" />
          {/* The kit's appearance (palette, radius, motion) applies before first paint, TeXeR's radius seeded first; see lib/appearance.ts for the motion level. */}
          <script dangerouslySetInnerHTML={{ __html: serializeEarlierSettings() + texerAppearance + serializeAppearanceScript() + texerFallback + motionBootScript }} />
        </head>

        <body
          suppressHydrationWarning
          className={cn(
            "min-h-screen bg-background font-sans text-foreground antialiased",
            "flex flex-col",
            fontSans.variable,
            fontMono.variable,
          )}
        >
          {/* The kit's appearance: the palette (data-theme and data-mode) and motion, which TeXeR's styles and the kit's parts both read. */}
          <ThemeProvider>
            <MotionProvider>
              <AuthProvider>
                {/* Pages size from this container, never the window; panes inside declare their own. */}
                <div className="@container flex w-full min-w-0 flex-1 flex-col">
                  <RecordingGate>{children}</RecordingGate>
                </div>
              </AuthProvider>
              {/* Inside the provider: the kit's toasts read its motion setting. */}
              <Toaster />
            </MotionProvider>
          </ThemeProvider>
          {/* Umami, self-hosted: on when it is configured. */}
          {UMAMI.script && <Script defer src={UMAMI.script} data-website-id={UMAMI.websiteId} strategy="afterInteractive" />}
        </body>
      </html>
    </>
  );
}
