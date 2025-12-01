import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { Product, ColorVariant } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product, selectedColor?: string) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const { data: colorVariants } = useQuery<ColorVariant[]>({
    queryKey: ["/api/color-variants"],
  });

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(parseFloat(price));
  };

  const getColorVariant = (slug: string) => {
    return colorVariants?.find(v => v.slug === slug);
  };

  const hasMultipleColors = product.colors && product.colors.length > 1;

  return (
    <Card className="group overflow-hidden hover-elevate transition-all duration-300" data-testid={`card-product-${product.id}`}>
      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-square overflow-hidden bg-muted">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            data-testid={`img-product-${product.id}`}
          />
          {product.stock < 5 && product.stock > 0 && (
            <Badge className="absolute top-3 right-3 bg-destructive text-destructive-foreground">
              Low Stock
            </Badge>
          )}
          {product.stock === 0 && (
            <Badge className="absolute top-3 right-3 bg-muted text-muted-foreground">
              Sold Out
            </Badge>
          )}
        </div>
      </Link>
      
      <div className="p-6">
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-semibold text-lg mb-2 hover:text-primary transition-colors" data-testid={`text-product-name-${product.id}`}>
            {product.name}
          </h3>
        </Link>
        {product.colors && product.colors.length > 0 && (
          <div className="flex items-center gap-1.5 mb-3">
            {product.colors.slice(0, 4).map(colorSlug => {
              const variant = getColorVariant(colorSlug);
              return variant?.hexValue ? (
                <div 
                  key={colorSlug}
                  className="w-4 h-4 rounded-full border"
                  style={{ backgroundColor: variant.hexValue }}
                  title={variant.name}
                />
              ) : (
                <div 
                  key={colorSlug}
                  className="w-4 h-4 rounded-full bg-muted border"
                  title={colorSlug}
                />
              );
            })}
            {product.colors.length > 4 && (
              <span className="text-xs text-muted-foreground">+{product.colors.length - 4}</span>
            )}
          </div>
        )}
        <p className="text-xl font-semibold mb-4 text-center" data-testid={`text-product-price-${product.id}`}>
          {formatPrice(product.price)}
        </p>
        <div className="flex justify-center">
          {hasMultipleColors ? (
            <Link href={`/product/${product.slug}`}>
              <Button
                size="sm"
                variant="outline"
                disabled={product.stock === 0}
                data-testid={`button-select-options-${product.id}`}
              >
                {product.stock === 0 ? "Sold Out" : "Select Options"}
              </Button>
            </Link>
          ) : (
            <Button
              size="sm"
              onClick={(e) => {
                e.preventDefault();
                const firstColor = product.colors?.[0] || 'default';
                onAddToCart(product, firstColor);
              }}
              disabled={product.stock === 0}
              data-testid={`button-add-to-cart-${product.id}`}
            >
              {product.stock === 0 ? "Sold Out" : "Add to Cart"}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
