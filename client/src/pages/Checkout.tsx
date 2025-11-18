import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { CartItem } from "@shared/schema";
import { useLocation } from "wouter";

const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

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
  paymentIntentId: string;
}

function CheckoutForm({ cartItems, onOrderComplete, paymentIntentId }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [, setLocation] = useLocation();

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

  const handleSubmit = async (data: CheckoutFormData) => {
    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      // First, confirm the payment with Stripe
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        redirect: "if_required",
        confirmParams: {
          return_url: `${window.location.origin}/order-confirmation/${paymentIntentId}`,
        },
      });

      if (error) {
        console.error("Stripe payment confirmation error:", error);
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      // Payment succeeded, now create the order
      const orderData = {
        ...data,
        total: cartItems.reduce((sum, item) => sum + parseFloat(item.product.price) * item.quantity, 0).toString(),
        stripePaymentIntentId: paymentIntent?.id || paymentIntentId,
        items: cartItems.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          productPrice: item.product.price,
          quantity: item.quantity,
        })),
      };

      const orderResponse = await apiRequest("POST", "/api/orders", orderData);
      const order = await orderResponse.json();

      // Order created successfully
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
              <PaymentElement />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={!stripe || isProcessing}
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
            {cartItems.map((item) => (
              <div key={item.product.id} className="flex gap-4" data-testid={`summary-item-${item.product.id}`}>
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  className="w-16 h-16 object-cover rounded-md"
                />
                <div className="flex-1">
                  <p className="font-semibold">{item.product.name}</p>
                  <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                  <p className="font-medium">
                    {formatPrice((parseFloat(item.product.price) * item.quantity).toString())}
                  </p>
                </div>
              </div>
            ))}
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
  const [clientSecret, setClientSecret] = useState("");
  const [paymentIntentId, setPaymentIntentId] = useState("");
  const [error, setError] = useState("");
  const [, setLocation] = useLocation();

  // Check for missing Stripe keys immediately
  if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
    return (
      <div className="min-h-screen py-12 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="font-serif text-4xl font-medium mb-4" data-testid="heading-checkout-error">Checkout Error</h1>
          <p className="text-destructive mb-6" data-testid="text-error-message">Payment system is not configured. Please contact support.</p>
          <Button onClick={() => setLocation("/shop")} data-testid="button-return-to-shop">Return to Shop</Button>
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (cartItems.length === 0) {
      setLocation("/shop");
      return;
    }

    const amount = cartItems.reduce(
      (sum, item) => sum + parseFloat(item.product.price) * item.quantity,
      0
    );

    apiRequest("POST", "/api/create-payment-intent", { amount })
      .then((res) => res.json())
      .then((data) => {
        if (data.message) {
          setError(data.message);
        } else {
          setClientSecret(data.clientSecret);
          setPaymentIntentId(data.paymentIntentId);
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

  if (!clientSecret || !stripePromise) {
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
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm cartItems={cartItems} onOrderComplete={onOrderComplete} paymentIntentId={paymentIntentId} />
        </Elements>
      </div>
    </div>
  );
}
