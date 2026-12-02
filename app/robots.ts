import type { MetadataRoute } from "next"
import { headers } from "next/headers"
import { absoluteUrl } from "@/lib/seo/pages"

/** The signed-in app, the operators' panel, invitations, and the API: nothing there is for a crawler. /md/ is where the .md copies are built; they are read at the pages' own addresses (/docs/compiling.md). */
const PRIVATE = ["/api/", "/admin", "/dashboard", "/pdfs", "/snips", "/projects", "/profile", "/settings", "/billing", "/statistics", "/invite/", "/md/"]

/** The reference sections, their plain-text copies, and their preview images, which AI assistants are invited to read and cite. */
const PUBLIC = ["/", "/docs", "/learn", "/library", "/llms.txt", "/llms-full.txt", "/og/"]

/**
 * Search engines' and AI assistants' crawlers and fetchers, allowed by name. A crawler that finds a group with its own name follows only that group, so each group repeats the private paths.
 *
 * GPTBot, OAI-SearchBot, and ChatGPT-User are OpenAI's; ClaudeBot, Claude-SearchBot, and Claude-User are Anthropic's; PerplexityBot and Perplexity-User are Perplexity's; Google-Extended and Applebot-Extended are the tokens Google and Apple read for AI use; CCBot is Common Crawl, which many models are trained on; Bingbot also feeds Copilot.
 */
const AI_AGENTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-User", "Claude-SearchBot", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "Bingbot"]

/**
 * On the operators' panel's host (admin.<domain>) there is nothing for a crawler and no sitemap. Crawling stays allowed there on purpose: a page is dropped from search only when a crawler can fetch it and read its noindex (every answer from that host carries X-Robots-Tag: noindex, see proxy.ts) or follow its redirect to the site. Blocking it here would keep any address already indexed in the results, with no way to learn it should go.
 */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = ((await headers()).get("x-forwarded-host") ?? (await headers()).get("host") ?? "").split(",")[0].trim().toLowerCase()
  if (host.startsWith("admin.")) return { rules: { userAgent: "*", allow: "/" } }
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_AGENTS, allow: PUBLIC, disallow: PRIVATE },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  }
}
