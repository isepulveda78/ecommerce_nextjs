import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(parseFloat(price));
  };

  const formatColor = (color: string) => {
    return color.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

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
        <p className="text-sm text-muted-foreground mb-3">{formatColor(product.color)}</p>
        <p className="text-xl font-semibold mb-4 text-center" data-testid={`text-product-price-${product.id}`}>
          {formatPrice(product.price)}
        </p>
        <div className="flex justify-center">
          <Button
            size="sm"
            onClick={(e) => {
              e.preventDefault();
              onAddToCart(product);
            }}
            disabled={product.stock === 0}
            data-testid={`button-add-to-cart-${product.id}`}
          >
            {product.stock === 0 ? "Sold Out" : "Add to Cart"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
