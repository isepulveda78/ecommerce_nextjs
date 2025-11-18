import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ProductCard from "@/components/ProductCard";
import CategoryFilter from "@/components/CategoryFilter";
import type { Product } from "@shared/schema";

interface ShopProps {
  onAddToCart: (product: Product) => void;
  initialCategory?: string;
}

export default function Shop({ onAddToCart, initialCategory = "all" }: ShopProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedMetal, setSelectedMetal] = useState("all");

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const filteredProducts = products?.filter((product) => {
    const categoryMatch = selectedCategory === "all" || product.category === selectedCategory;
    const metalMatch = selectedMetal === "all" || product.metal === selectedMetal;
    return categoryMatch && metalMatch;
  }) || [];

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-[960px] mx-auto">
        <div className="mb-8">
          <h1 className="font-serif text-4xl md:text-5xl font-medium mb-4" data-testid="heading-category">
            {selectedCategory === "all" 
              ? "All Jewelry" 
              : selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}
          </h1>
          <p className="text-muted-foreground" data-testid="text-product-count">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filter Sidebar */}
          <aside className="lg:col-span-1">
            <CategoryFilter
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedMetal={selectedMetal}
              onMetalChange={setSelectedMetal}
            />
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-3">
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="aspect-square bg-muted rounded-lg animate-pulse" />
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-12" data-testid="empty-state-products">
                <p className="text-muted-foreground">No products found matching your filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
