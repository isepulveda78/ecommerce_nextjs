import { Link } from "wouter";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t mt-auto">
      <div className="max-w-[960px] mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          {/* Logo - aligned with header */}
          <Link href="/">
            <h2 className="font-serif text-2xl md:text-3xl font-medium tracking-wide cursor-pointer">
              Elegance
            </h2>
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
          </nav>
        </div>

        {/* Copyright */}
        <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {currentYear} Elegance Jewelry. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
