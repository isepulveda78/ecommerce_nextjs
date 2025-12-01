import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, ShieldCheck, Truck, RefreshCcw, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "wouter";
import type { Product, ColorVariant } from "@shared/schema";

interface ProductDetailProps {
  onAddToCart: (product: Product, selectedColor: string) => void;
}

export default function ProductDetail({ onAddToCart }: ProductDetailProps) {
  const [, params] = useRoute("/product/:slug");
  const productSlug = params?.slug;
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPosition({ x, y });
  };

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["/api/products/slug", productSlug],
    enabled: !!productSlug,
  });

  const { data: colorVariants } = useQuery<ColorVariant[]>({
    queryKey: ["/api/color-variants"],
  });

  useEffect(() => {
    if (product && product.colors && product.colors.length > 0 && !selectedColor) {
      setSelectedColor(product.colors[0]);
    }
  }, [product, selectedColor]);

  const getColorVariant = (slug: string) => {
    return colorVariants?.find(v => v.slug === slug);
  };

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

  if (isLoading) {
    return (
      <div className="min-h-screen py-12 px-6">
        <div className="max-w-[960px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-square bg-muted rounded-lg animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 bg-muted rounded animate-pulse" />
              <div className="h-6 bg-muted rounded animate-pulse w-1/2" />
              <div className="h-20 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen py-12 px-6">
        <div className="max-w-[960px] mx-auto text-center">
          <h1 className="text-2xl font-semibold mb-4">Product not found</h1>
          <Link href="/shop">
            <Button data-testid="button-back-to-shop">Back to Shop</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-[960px] mx-auto">
        <Link href="/shop">
          <Button variant="ghost" className="mb-8" data-testid="button-back">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Shop
          </Button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image with Zoom and Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div 
              ref={imageContainerRef}
              className="aspect-square overflow-hidden rounded-lg bg-muted relative cursor-zoom-in group"
              onMouseEnter={() => setIsZooming(true)}
              onMouseLeave={() => setIsZooming(false)}
              onMouseMove={handleMouseMove}
            >
              {(() => {
                const allImages = [product.imageUrl, ...(product.images || [])];
                const currentImage = allImages[selectedImageIndex] || product.imageUrl;
                return (
                  <>
                    <img
                      src={currentImage}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      data-testid="img-product-detail"
                    />
                    {/* Zoom indicator */}
                    <div className="absolute bottom-3 right-3 bg-background/80 backdrop-blur-sm rounded-full p-2 opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <ZoomIn className="h-4 w-4" />
                    </div>
                    {/* Zoomed image overlay */}
                    {isZooming && (
                      <div 
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          backgroundImage: `url(${currentImage})`,
                          backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                          backgroundSize: '200%',
                          backgroundRepeat: 'no-repeat',
                        }}
                      />
                    )}
                    {/* Navigation arrows for multiple images */}
                    {allImages.length > 1 && (
                      <>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full opacity-0 group-hover:opacity-90 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedImageIndex((prev) => 
                              prev === 0 ? allImages.length - 1 : prev - 1
                            );
                          }}
                          data-testid="button-prev-image"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </Button>
                        <Button
                          variant="secondary"
                          size="icon"
                          className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full opacity-0 group-hover:opacity-90 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedImageIndex((prev) => 
                              prev === allImages.length - 1 ? 0 : prev + 1
                            );
                          }}
                          data-testid="button-next-image"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </Button>
                      </>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Thumbnail Gallery */}
            {(() => {
              const allImages = [product.imageUrl, ...(product.images || [])];
              if (allImages.length <= 1) return null;
              return (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {allImages.map((img, index) => (
                    <button
                      key={index}
                      className={`flex-shrink-0 w-20 h-20 rounded-md overflow-hidden border-2 transition-all ${
                        selectedImageIndex === index 
                          ? 'border-primary ring-2 ring-primary/20' 
                          : 'border-transparent hover:border-muted-foreground/30'
                      }`}
                      onClick={() => setSelectedImageIndex(index)}
                      data-testid={`button-thumbnail-${index}`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} view ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Product Details */}
          <div className="lg:sticky lg:top-24 lg:h-fit">
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-3xl md:text-4xl font-medium mb-4" data-testid="text-product-name">
                  {product.name}
                </h1>
                <p className="text-3xl font-semibold mb-2" data-testid="text-product-price">
                  {formatPrice(product.price)}
                </p>
                <div className="flex flex-wrap gap-2 items-center">
                  <Badge variant="secondary">{product.category}</Badge>
                  {product.stock < 5 && product.stock > 0 && (
                    <Badge variant="destructive">Only {product.stock} left</Badge>
                  )}
                  {product.stock === 0 && (
                    <Badge variant="secondary">Out of Stock</Badge>
                  )}
                </div>
              </div>

              <Separator />

              {/* Color Selection */}
              {product.colors && product.colors.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Select Color</h3>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((colorSlug) => {
                      const variant = getColorVariant(colorSlug);
                      return (
                        <button
                          key={colorSlug}
                          onClick={() => setSelectedColor(colorSlug)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-md border transition-all ${
                            selectedColor === colorSlug
                              ? 'border-primary ring-2 ring-primary/20 bg-primary/5'
                              : 'border-border hover:border-muted-foreground/50'
                          }`}
                          data-testid={`button-color-${colorSlug}`}
                        >
                          {variant?.hexValue && (
                            <div 
                              className="w-5 h-5 rounded-full border"
                              style={{ backgroundColor: variant.hexValue }}
                            />
                          )}
                          <span className="text-sm font-medium">
                            {variant?.name || formatColor(colorSlug)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">Description</h3>
                <div 
                  className="text-muted-foreground leading-relaxed prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                  data-testid="text-product-description"
                />
              </div>

              <Separator />

              <div className="space-y-3">
                <h3 className="font-semibold">Specifications</h3>
                <div className="space-y-2 text-sm">
                  {selectedColor && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Selected Color</span>
                      <span className="font-medium flex items-center gap-2">
                        {(() => {
                          const variant = getColorVariant(selectedColor);
                          return (
                            <>
                              {variant?.hexValue && (
                                <div 
                                  className="w-4 h-4 rounded-full border"
                                  style={{ backgroundColor: variant.hexValue }}
                                />
                              )}
                              {variant?.name || formatColor(selectedColor)}
                            </>
                          );
                        })()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Category</span>
                    <span className="font-medium capitalize">{product.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stock</span>
                    <span className="font-medium">{product.stock} available</span>
                  </div>
                </div>
              </div>

              <Button
                size="lg"
                className="w-full"
                onClick={() => {
                  if (selectedColor) {
                    onAddToCart(product, selectedColor);
                  }
                }}
                disabled={product.stock === 0 || !selectedColor}
                data-testid="button-add-to-cart"
              >
                {product.stock === 0 ? "Out of Stock" : !selectedColor ? "Select a Color" : "Add to Cart"}
              </Button>

              <div className="space-y-3 pt-4">
                <div className="flex items-start gap-3 text-sm">
                  <Truck className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Free Shipping</p>
                    <p className="text-muted-foreground">Complimentary shipping on all orders</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <RefreshCcw className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">30-Day Returns</p>
                    <p className="text-muted-foreground">Easy returns within 30 days</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <ShieldCheck className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Secure Payment</p>
                    <p className="text-muted-foreground">Encrypted transactions via Stripe</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
