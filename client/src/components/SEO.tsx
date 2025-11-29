import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import type { SiteSettings } from "@shared/schema";

interface SEOProps {
  title?: string;
  description?: string;
}

export default function SEO({ title, description }: SEOProps) {
  const { data: settings, isLoading } = useQuery<SiteSettings | null>({
    queryKey: ["/api/settings"],
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  useEffect(() => {
    // Wait for settings to load before setting meta tags
    if (isLoading) return;
    
    const siteTitle = settings?.siteTitle || "Ringler Designs";
    const siteDescription = settings?.siteDescription || "Handcrafted stained glass jewelry by Jessica Ringler";

    const pageTitle = title ? `${title} | ${siteTitle}` : siteTitle;
    document.title = pageTitle;

    const finalDescription = description || siteDescription;

    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", finalDescription);

    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement("meta");
      ogTitle.setAttribute("property", "og:title");
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute("content", pageTitle);

    let ogDescription = document.querySelector('meta[property="og:description"]');
    if (!ogDescription) {
      ogDescription = document.createElement("meta");
      ogDescription.setAttribute("property", "og:description");
      document.head.appendChild(ogDescription);
    }
    ogDescription.setAttribute("content", description || siteDescription);

    // Update favicon if set
    if (settings?.faviconUrl) {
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
  }, [settings, title, description, isLoading]);

  return null;
}
