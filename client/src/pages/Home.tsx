import { useQuery } from "@tanstack/react-query";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import type { Product } from "@shared/schema";

interface HomeProps {
  onAddToCart: (product: Product) => void;
}

interface ProductsResult {
  products: Product[];
  total: number;
  page: number;
  totalPages: number;
}

export default function Home({ onAddToCart }: HomeProps) {
  const { data, isLoading } = useQuery<ProductsResult>({
    queryKey: ["/api/products"],
    queryFn: async () => {
      const response = await fetch("/api/products?limit=4");
      if (!response.ok) throw new Error("Failed to fetch products");
      return response.json();
    },
  });

  const { data: newArrivalsData, isLoading: isLoadingNewArrivals } = useQuery<ProductsResult>({
    queryKey: ["/api/products", "new-arrivals"],
    queryFn: async () => {
      const response = await fetch("/api/products?limit=4&sort=newest");
      if (!response.ok) throw new Error("Failed to fetch new arrivals");
      return response.json();
    },
  });

  const featuredProducts = data?.products || [];
  const newArrivals = newArrivalsData?.products || [];

  return (
    <div>
      <Hero />
      
      {/* Featured Products Section */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-[960px] mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-medium mb-4">
              Featured Collection
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Handpicked selections from our latest arrivals
            </p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-square bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/shop">
              <Button size="lg" data-testid="button-view-all">
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-16 bg-muted/30" data-testid="section-trust">
        <div className="max-w-[960px] mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div data-testid="trust-free-shipping">
              <h3 className="font-semibold text-lg mb-2">Free Shipping</h3>
              <p className="text-muted-foreground">
                Complimentary shipping on all orders
              </p>
            </div>
            <div data-testid="trust-returns">
              <h3 className="font-semibold text-lg mb-2">30-Day Returns</h3>
              <p className="text-muted-foreground">
                Easy returns within 30 days of purchase
              </p>
            </div>
            <div data-testid="trust-secure-payment">
              <h3 className="font-semibold text-lg mb-2">Secure Payment</h3>
              <p className="text-muted-foreground">
                Safe and encrypted transactions
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="py-16 md:py-24 px-6" data-testid="section-new-arrivals">
        <div className="max-w-[960px] mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-medium mb-4">
              New Arrivals
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              The latest additions to our collection
            </p>
          </div>

          {isLoadingNewArrivals ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-square bg-muted rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {newArrivals.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={onAddToCart}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/shop">
              <Button variant="outline" size="lg" data-testid="button-view-new-arrivals">
                View All New Arrivals
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
