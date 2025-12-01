import { ShoppingCart, Menu, X, User, Search, LogOut, Settings, UserCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import type { SiteSettings } from "@shared/schema";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface HeaderProps {
  cartItemCount: number;
  onCartClick: () => void;
  onSearchClick?: () => void;
}

export default function Header({ cartItemCount, onCartClick, onSearchClick }: HeaderProps) {
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { isAuthenticated, isAdmin } = useAuth();

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };
  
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
          </nav>

          {/* Search, Account & Cart Icons */}
          <div className="flex items-center gap-1">
            {/* Search Dropdown */}
            <Popover open={searchOpen} onOpenChange={setSearchOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-search"
                >
                  <Search className="h-5 w-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-72 p-2">
                <form onSubmit={handleSearch} className="flex gap-2">
                  <Input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1"
                    data-testid="input-search"
                  />
                  <Button type="submit" size="icon" data-testid="button-search-submit">
                    <Search className="h-4 w-4" />
                  </Button>
                </form>
              </PopoverContent>
            </Popover>

            {/* Account Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  data-testid="button-account-menu"
                >
                  <User className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {isAuthenticated ? (
                  <>
                    <DropdownMenuItem 
                      onClick={() => setLocation("/account")}
                      data-testid="dropdown-account"
                    >
                      <UserCircle className="mr-2 h-4 w-4" />
                      My Account
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem 
                        onClick={() => setLocation("/admin")}
                        data-testid="dropdown-admin"
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        Admin Panel
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={async () => {
                        await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
                        window.location.href = "/";
                      }}
                      data-testid="dropdown-logout"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuItem 
                      onClick={() => setLocation("/login")}
                      data-testid="dropdown-login"
                    >
                      <User className="mr-2 h-4 w-4" />
                      Login
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={() => setLocation("/signup")}
                      data-testid="dropdown-signup"
                    >
                      <UserCircle className="mr-2 h-4 w-4" />
                      Sign Up
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Cart Icon */}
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
