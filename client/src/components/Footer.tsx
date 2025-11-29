import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { SiteSettings } from "@shared/schema";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  
  const { data: settings } = useQuery<SiteSettings | null>({
    queryKey: ["/api/settings"],
  });

  return (
    <footer className="border-t mt-auto">
      <div className="max-w-[960px] mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          {/* Logo - aligned with header */}
          <Link href="/">
            {settings?.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt="Elegance Jewelry"
                className="h-16 md:h-20 w-auto object-contain cursor-pointer"
                data-testid="img-footer-logo"
              />
            ) : (
              <h2 className="font-serif text-2xl md:text-3xl font-medium tracking-wide cursor-pointer">
                Elegance
              </h2>
            )}
          </Link>

          {/* Links */}
          <nav className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <Link href="/shop" className="hover:text-foreground transition-colors">
              Shop All
            </Link>
            <Link href="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-foreground transition-colors">
              Contact
            </Link>
            <Link href="/account" className="hover:text-foreground transition-colors">
              Account
            </Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors" data-testid="link-privacy">
              Privacy
            </Link>
          </nav>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} Ringler Designs. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
