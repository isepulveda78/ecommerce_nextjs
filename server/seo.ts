import { storage } from "./storage";

interface SEOData {
  siteTitle: string;
  siteDescription: string;
  faviconUrl: string;
}

let cachedSettings: SEOData | null = null;
let cacheTime: number = 0;
const CACHE_TTL = 60000; // 1 minute cache

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function getSEOData(): Promise<SEOData> {
  const now = Date.now();
  
  if (cachedSettings && now - cacheTime < CACHE_TTL) {
    return cachedSettings;
  }
  
  try {
    const settings = await storage.getSiteSettings();
    cachedSettings = {
      siteTitle: settings?.siteTitle || "Ringler Designs",
      siteDescription: settings?.siteDescription || "Handcrafted stained glass jewelry by Jessica Ringler",
      faviconUrl: settings?.faviconUrl || "/favicon.png",
    };
    cacheTime = now;
    return cachedSettings;
  } catch (error) {
    return {
      siteTitle: "Ringler Designs",
      siteDescription: "Handcrafted stained glass jewelry by Jessica Ringler",
      faviconUrl: "/favicon.png",
    };
  }
}

export async function injectSEOTags(html: string): Promise<string> {
  const seo = await getSEOData();
  
  return html
    .replace(/__SITE_TITLE__/g, escapeHtml(seo.siteTitle))
    .replace(/__META_DESCRIPTION__/g, escapeHtml(seo.siteDescription))
    .replace(/__FAVICON_URL__/g, escapeHtml(seo.faviconUrl));
}

export function clearSEOCache(): void {
  cachedSettings = null;
  cacheTime = 0;
}
