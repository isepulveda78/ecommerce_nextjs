import { ShoppingCart, Menu, X, User } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import type { SiteSettings } from "@shared/schema";

interface HeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
}

export default function Header({ cartItemCount, onCartClick }: HeaderProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, isAdmin } = useAuth();
  
  // Fetch site settings for logo
  const { data: settings } = useQuery<SiteSettings | null>({
    queryKey: ["/api/settings"],
  });

  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/shop", label: "Shop All" },
    { path: "/custom-order", label: "Custom Orders" },
    { path: "/about", label: "About" },
    { path: "/contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="max-w-[960px] mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="button-mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>

          {/* Logo */}
          <Link href="/" data-testid="link-home">
            {settings?.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt="Elegance Jewelry"
                className="h-14 md:h-16 w-auto object-contain cursor-pointer"
                data-testid="img-logo"
              />
            ) : (
              <h1 className="font-serif text-2xl md:text-3xl font-medium tracking-wide cursor-pointer">
                Elegance
              </h1>
            )}
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link key={link.path} href={link.path}>
                <Button
                  variant="ghost"
                  className={location === link.path ? "bg-accent" : ""}
                  data-testid={`link-${link.label.toLowerCase().replace(/\s/g, '-')}`}
                >
                  {link.label}
                </Button>
              </Link>
            ))}
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link href="/admin">
                    <Button
                      variant="ghost"
                      className={location === "/admin" ? "bg-accent" : ""}
                      data-testid="link-admin"
                    >
                      Admin
                    </Button>
                  </Link>
                )}
                <Link href="/account">
                  <Button variant="ghost" data-testid="link-account">
                    Account
                  </Button>
                </Link>
                <Button 
                  variant="ghost" 
                  data-testid="button-logout"
                  onClick={async () => {
                    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
                    window.location.href = "/";
                  }}
                >
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" data-testid="link-login">
                    Login
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button variant="ghost" data-testid="link-sign-up">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </nav>

          {/* Account & Cart Icons */}
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <Link href="/account">
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-account"
                >
                  <User className="h-5 w-5" />
                </Button>
              </Link>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={onCartClick}
              data-testid="button-cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 h-5 w-5 min-w-5 min-h-5 flex items-center justify-center bg-primary text-primary-foreground text-[10px] leading-none rounded-full font-medium"
                  data-testid="badge-cart-count"
                >
                  {cartItemCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link key={link.path} href={link.path}>
                  <Button
                    variant="ghost"
                    className={`w-full justify-start ${location === link.path ? "bg-accent" : ""}`}
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid={`mobile-link-${link.label.toLowerCase().replace(/\s/g, '-')}`}
                  >
                    {link.label}
                  </Button>
                </Link>
              ))}
              {isAuthenticated ? (
                <>
                  {isAdmin && (
                    <Link href="/admin">
                      <Button
                        variant="ghost"
                        className={`w-full justify-start ${location === "/admin" ? "bg-accent" : ""}`}
                        onClick={() => setMobileMenuOpen(false)}
                        data-testid="mobile-link-admin"
                      >
                        Admin
                      </Button>
                    </Link>
                  )}
                  <Link href="/account">
                    <Button
                      variant="ghost"
                      className={`w-full justify-start ${location === "/account" ? "bg-accent" : ""}`}
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-link-account"
                    >
                      Account
                    </Button>
                  </Link>
                  <Button 
                    variant="ghost" 
                    className="w-full justify-start"
                    onClick={async () => {
                      setMobileMenuOpen(false);
                      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
                      window.location.href = "/";
                    }}
                    data-testid="mobile-button-logout"
                  >
                    Logout
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/login">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-link-login"
                    >
                      Login
                    </Button>
                  </Link>
                  <Link href="/signup">
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start"
                      onClick={() => setMobileMenuOpen(false)}
                      data-testid="mobile-link-sign-up"
                    >
                      Sign Up
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
