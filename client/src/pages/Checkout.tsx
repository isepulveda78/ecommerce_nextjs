import { useEffect, useState, useRef, useCallback } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { CartItem, ColorVariant } from "@shared/schema";
import { useLocation } from "wouter";

declare global {
  interface Window {
    Square?: {
      payments: (appId: string, locationId: string) => Promise<Payments>;
    };
  }
}

interface Payments {
  card: () => Promise<Card>;
}

interface Card {
  attach: (selector: string) => Promise<void>;
  tokenize: () => Promise<TokenResult>;
  destroy: () => Promise<void>;
}

interface TokenResult {
  status: string;
  token?: string;
  errors?: Array<{ message: string }>;
}

const checkoutFormSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  customerEmail: z.string().email("Invalid email address"),
  customerPhone: z.string().min(10, "Phone number must be at least 10 digits"),
  shippingAddress: z.string().min(5, "Address is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  zipCode: z.string().min(5, "ZIP code is required"),
});

type CheckoutFormData = z.infer<typeof checkoutFormSchema>;

interface CheckoutFormProps {
  cartItems: CartItem[];
  onOrderComplete: (orderId: string) => void;
  squareConfig: { appId: string; locationId: string; environment: string };
}

function CheckoutForm({ cartItems, onOrderComplete, squareConfig }: CheckoutFormProps) {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [cardReady, setCardReady] = useState(false);
  const [, setLocation] = useLocation();
  const cardRef = useRef<Card | null>(null);
  const cardContainerRef = useRef<HTMLDivElement>(null);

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

  const form = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      shippingAddress: "",
      city: "",
      state: "",
      zipCode: "",
    },
  });

  const initializeCard = useCallback(async () => {
    if (!window.Square || !cardContainerRef.current) return;

    try {
      const payments = await window.Square.payments(squareConfig.appId, squareConfig.locationId);
      const card = await payments.card();
      await card.attach('#card-container');
      cardRef.current = card;
      setCardReady(true);
    } catch (error) {
      console.error('Failed to initialize Square card:', error);
      toast({
        title: "Payment Error",
        description: "Failed to load payment form. Please refresh the page.",
        variant: "destructive",
      });
    }
  }, [squareConfig.appId, squareConfig.locationId, toast]);

  useEffect(() => {
    const loadSquareScript = () => {
      if (window.Square) {
        initializeCard();
        return;
      }

      const script = document.createElement('script');
      script.src = squareConfig.environment === 'production'
        ? 'https://web.squarecdn.com/v1/square.js'
        : 'https://sandbox.web.squarecdn.com/v1/square.js';
      script.onload = () => initializeCard();
      script.onerror = () => {
        toast({
          title: "Payment Error",
          description: "Failed to load payment system. Please try again later.",
          variant: "destructive",
        });
      };
      document.head.appendChild(script);
    };

    loadSquareScript();

    return () => {
      if (cardRef.current) {
        cardRef.current.destroy().catch(console.error);
      }
    };
  }, [initializeCard, squareConfig.environment, toast]);

  const handleSubmit = async (data: CheckoutFormData) => {
    if (!cardRef.current) {
      toast({
        title: "Payment Error",
        description: "Payment form not ready. Please wait and try again.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      const result = await cardRef.current.tokenize();
      
      if (result.status !== 'OK' || !result.token) {
        const errorMessage = result.errors?.[0]?.message || 'Failed to process card';
        toast({
          title: "Payment Error",
          description: errorMessage,
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      // Send cart items to server - total is calculated server-side for security
      const cartItemsForPayment = cartItems.map(item => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      const paymentData = await apiRequest("POST", "/api/square/process-payment", {
        sourceId: result.token,
        items: cartItemsForPayment,
      });
      
      if (!paymentData.success) {
        toast({
          title: "Payment Failed",
          description: paymentData.message || "Payment could not be processed",
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      // Use server-calculated total (in cents, convert to dollars)
      const serverTotal = (paymentData.totalCents / 100).toFixed(2);

      const orderData = {
        ...data,
        total: serverTotal,
        paymentId: paymentData.paymentId,
        items: cartItems.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          productPrice: item.product.price,
          selectedColor: item.selectedColor,
          quantity: item.quantity,
        })),
      };

      const order = await apiRequest("POST", "/api/orders", orderData);

      onOrderComplete(order.id);
      setLocation(`/order-confirmation/${order.id}`);
      
      toast({
        title: "Order placed successfully!",
        description: `Your order #${order.id} has been confirmed`,
      });
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to process order",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
      {/* Checkout Form */}
      <div>
        <h2 className="text-2xl font-serif font-medium mb-6">Shipping Information</h2>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John Doe" {...field} data-testid="input-customer-name" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="john@example.com" {...field} data-testid="input-customer-email" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input placeholder="(555) 123-4567" {...field} data-testid="input-customer-phone" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="shippingAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Street Address</FormLabel>
                  <FormControl>
                    <Input placeholder="123 Main St" {...field} data-testid="input-shipping-address" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="New York" {...field} data-testid="input-city" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="state"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>State</FormLabel>
                    <FormControl>
                      <Input placeholder="NY" {...field} data-testid="input-state" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="zipCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ZIP Code</FormLabel>
                  <FormControl>
                    <Input placeholder="10001" {...field} data-testid="input-zip-code" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator className="my-6" />

            <div>
              <h2 className="text-2xl font-serif font-medium mb-6">Payment Information</h2>
              <div 
                id="card-container" 
                ref={cardContainerRef}
                className="min-h-[50px] p-4 border rounded-md bg-background"
                data-testid="square-card-container"
              />
              {!cardReady && (
                <p className="text-sm text-muted-foreground mt-2">Loading payment form...</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={!cardReady || isProcessing}
              data-testid="button-place-order"
            >
              {isProcessing ? "Processing..." : `Place Order - ${formatPrice(subtotal.toString())}`}
            </Button>
          </form>
        </Form>
      </div>

      {/* Order Summary */}
      <div className="lg:sticky lg:top-24 lg:h-fit">
        <Card className="p-6">
          <h2 className="text-2xl font-serif font-medium mb-6">Order Summary</h2>
          <div className="space-y-4 mb-6">
            {cartItems.map((item) => {
              const itemKey = `${item.product.id}-${item.selectedColor}`;
              const colorHex = getColorHex(item.selectedColor);
              return (
                <div key={itemKey} className="flex gap-4" data-testid={`summary-item-${itemKey}`}>
                  <img
                    src={item.product.imageUrl}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded-md"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{item.product.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                      {colorHex && (
                        <span 
                          className="w-3 h-3 rounded-full border inline-block"
                          style={{ backgroundColor: colorHex }}
                        />
                      )}
                      {getColorName(item.selectedColor)} • Qty: {item.quantity}
                    </p>
                    <p className="font-medium">
                      {formatPrice((parseFloat(item.product.price) * item.quantity).toString())}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          <Separator className="mb-4" />
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span data-testid="text-summary-subtotal">{formatPrice(subtotal.toString())}</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span data-testid="text-summary-total">{formatPrice(subtotal.toString())}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

interface CheckoutProps {
  cartItems: CartItem[];
  onOrderComplete: (orderId: string) => void;
}

export default function Checkout({ cartItems, onOrderComplete }: CheckoutProps) {
  const [squareConfig, setSquareConfig] = useState<{ appId: string; locationId: string; environment: string } | null>(null);
  const [error, setError] = useState("");
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (cartItems.length === 0) {
      setLocation("/shop");
      return;
    }

    fetch("/api/square/config")
      .then((res) => res.json())
      .then((data) => {
        if (data.message) {
          setError(data.message);
        } else {
          setSquareConfig(data);
        }
      })
      .catch((err) => {
        setError("Failed to initialize payment. Please try again.");
      });
  }, [cartItems, setLocation]);

  if (cartItems.length === 0) {
    return null;
  }

  if (error) {
    return (
      <div className="min-h-screen py-12 px-6">
        <div className="max-w-[960px] mx-auto text-center">
          <h1 className="font-serif text-4xl font-medium mb-4" data-testid="heading-checkout-error">Checkout Error</h1>
          <p className="text-destructive mb-6" data-testid="text-error-message">{error}</p>
          <Button onClick={() => setLocation("/shop")} data-testid="button-return-to-shop">Return to Shop</Button>
        </div>
      </div>
    );
  }

  if (!squareConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-[960px] mx-auto">
        <h1 className="font-serif text-4xl font-medium mb-8">Checkout</h1>
        <CheckoutForm 
          cartItems={cartItems} 
          onOrderComplete={onOrderComplete} 
          squareConfig={squareConfig}
        />
      </div>
    </div>
  );
}
