import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { SiteSettings } from "@shared/schema";

interface SEOProps {
  title?: string;
  description?: string;
}

export default function SEO({ title, description }: SEOProps) {
  const { data: settings } = useQuery<SiteSettings | null>({
    queryKey: ["/api/settings"],
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    // Only update when we have settings data
    if (!settings) {
      console.log("[SEO] No settings yet, waiting...");
      return;
    }
    
    console.log("[SEO] Settings loaded:", settings.siteDescription);
    
    const siteTitle = settings.siteTitle || "Ringler Designs";
    const siteDescription = settings.siteDescription || "Handcrafted stained glass jewelry by Jessica Ringler";

    const pageTitle = title ? `${title} | ${siteTitle}` : siteTitle;
    document.title = pageTitle;

    const finalDescription = description || siteDescription;
    console.log("[SEO] Setting description to:", finalDescription);

    // Update meta description - use id for more reliable selection
    const metaDescription = document.getElementById("meta-description");
    console.log("[SEO] Found meta element:", metaDescription);
    if (metaDescription) {
      metaDescription.setAttribute("content", finalDescription);
      console.log("[SEO] Updated meta description successfully");
    } else {
      console.log("[SEO] Meta description element not found!");
    }

    // Update og:title
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement("meta");
      ogTitle.setAttribute("property", "og:title");
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute("content", pageTitle);

    // Update og:description
    let ogDescription = document.querySelector('meta[property="og:description"]');
    if (!ogDescription) {
      ogDescription = document.createElement("meta");
      ogDescription.setAttribute("property", "og:description");
      document.head.appendChild(ogDescription);
    }
    ogDescription.setAttribute("content", finalDescription);

    // Update favicon if set
    if (settings.faviconUrl) {
      let favicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
      if (!favicon) {
        favicon = document.createElement("link");
        favicon.setAttribute("rel", "icon");
        document.head.appendChild(favicon);
      }
      favicon.setAttribute("href", settings.faviconUrl);
      favicon.setAttribute("type", "image/png");

      // Also set apple-touch-icon for iOS
      let appleTouchIcon = document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement;
      if (!appleTouchIcon) {
        appleTouchIcon = document.createElement("link");
        appleTouchIcon.setAttribute("rel", "apple-touch-icon");
        document.head.appendChild(appleTouchIcon);
      }
      appleTouchIcon.setAttribute("href", settings.faviconUrl);
    }
  }, [settings, title, description]);

  return null;
}
