import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Minus, Plus, X, ShoppingBag } from "lucide-react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { CartItem, ColorVariant } from "@shared/schema";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, selectedColor: string, newQuantity: number) => void;
  onRemoveItem: (productId: string, selectedColor: string) => void;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
}: CartDrawerProps) {
  const { data: colorVariants } = useQuery<ColorVariant[]>({
    queryKey: ["/api/color-variants"],
  });

  const getColorName = (slug: string) => {
    const variant = colorVariants?.find(v => v.slug === slug);
    return variant?.name || slug.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const getColorHex = (slug: string) => {
    const variant = colorVariants?.find(v => v.slug === slug);
    return variant?.hexValue || null;
  };

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(parseFloat(price));
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + parseFloat(item.product.price) * item.quantity,
    0
  );

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col" data-testid="drawer-cart">
        <SheetHeader>
          <SheetTitle className="text-2xl font-serif">Shopping Cart</SheetTitle>
        </SheetHeader>

        {cartItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-12">
            <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
            <p className="text-muted-foreground mb-6">Your cart is empty</p>
            <Link href="/shop">
              <Button onClick={onClose} data-testid="button-continue-shopping">
                Continue Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto py-6">
              <div className="space-y-6">
                {cartItems.map((item) => {
                  const itemKey = `${item.product.id}-${item.selectedColor}`;
                  const colorHex = getColorHex(item.selectedColor);
                  return (
                    <div key={itemKey} className="flex gap-4" data-testid={`cart-item-${itemKey}`}>
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-md"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-semibold" data-testid={`text-cart-item-name-${itemKey}`}>
                              {item.product.name}
                            </h4>
                            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                              {colorHex && (
                                <span 
                                  className="w-3 h-3 rounded-full border inline-block"
                                  style={{ backgroundColor: colorHex }}
                                />
                              )}
                              {getColorName(item.selectedColor)}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => onRemoveItem(item.product.id, item.selectedColor)}
                            data-testid={`button-remove-item-${itemKey}`}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 border rounded-md">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedColor, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              data-testid={`button-decrease-quantity-${itemKey}`}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center" data-testid={`text-quantity-${itemKey}`}>
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => onUpdateQuantity(item.product.id, item.selectedColor, item.quantity + 1)}
                              data-testid={`button-increase-quantity-${itemKey}`}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <p className="font-semibold" data-testid={`text-item-total-${itemKey}`}>
                            {formatPrice((parseFloat(item.product.price) * item.quantity).toString())}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <SheetFooter className="border-t pt-6">
              <div className="w-full space-y-4">
                <div className="flex justify-between items-center text-lg">
                  <span className="font-semibold">Subtotal</span>
                  <span className="font-bold" data-testid="text-cart-subtotal">
                    {formatPrice(subtotal.toString())}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  Shipping calculated at checkout
                </p>
                <Link href="/checkout">
                  <Button className="w-full" size="lg" onClick={onClose} data-testid="button-checkout">
                    Proceed to Checkout
                  </Button>
                </Link>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
