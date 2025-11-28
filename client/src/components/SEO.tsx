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
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    const siteTitle = settings?.siteTitle || "Elegance Jewelry";
    const siteDescription = settings?.siteDescription || "Discover exquisite handcrafted jewelry pieces";

    const pageTitle = title ? `${title} | ${siteTitle}` : siteTitle;
    document.title = pageTitle;

    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.setAttribute("name", "description");
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", description || siteDescription);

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
  }, [settings, title, description]);

  return null;
}
