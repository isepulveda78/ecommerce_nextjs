import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Shop from "@/pages/Shop";
import ProductDetail from "@/pages/ProductDetail";
import Checkout from "@/pages/Checkout";
import OrderConfirmation from "@/pages/OrderConfirmation";
import Admin from "@/pages/Admin";
import Account from "@/pages/Account";
import Contact from "@/pages/Contact";
import About from "@/pages/About";
import Privacy from "@/pages/Privacy";
import CustomOrder from "@/pages/CustomOrder";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CartDrawer from "@/components/CartDrawer";
import SEO from "@/components/SEO";
import type { Product, CartItem } from "@shared/schema";

function Router() {
  const { toast } = useToast();
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("cart");
    return saved ? JSON.parse(saved) : [];
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (product: Product, selectedColor?: string) => {
    const colorToUse = selectedColor || (product.colors && product.colors.length > 0 ? product.colors[0] : 'default');
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id && item.selectedColor === colorToUse);
      if (existing) {
        toast({
          title: "Updated cart",
          description: `Increased quantity of ${product.name}`,
        });
        return prev.map((item) =>
          item.product.id === product.id && item.selectedColor === colorToUse
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        toast({
          title: "Added to cart",
          description: `${product.name} has been added to your cart`,
        });
        return [
          ...prev,
          {
            product: {
              id: product.id,
              name: product.name,
              price: product.price,
              imageUrl: product.imageUrl,
              category: product.category,
            },
            selectedColor: colorToUse,
            quantity: 1,
          },
        ];
      }
    });
  };

  const updateQuantity = (productId: string, selectedColor: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId && item.selectedColor === selectedColor 
          ? { ...item, quantity: newQuantity } 
          : item
      )
    );
  };

  const removeItem = (productId: string, selectedColor: string) => {
    setCartItems((prev) => prev.filter((item) => 
      !(item.product.id === productId && item.selectedColor === selectedColor)
    ));
    toast({
      title: "Removed from cart",
      description: "Item has been removed from your cart",
    });
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const handleOrderComplete = (orderId: string) => {
    clearCart();
    toast({
      title: "Order placed successfully!",
      description: `Your order #${orderId} has been confirmed`,
    });
  };

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex flex-col min-h-screen">
      <SEO />
      <Header cartItemCount={cartItemCount} onCartClick={() => setIsCartOpen(true)} />
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
      />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={() => <Home onAddToCart={addToCart} />} />
          <Route path="/shop" component={() => <Shop onAddToCart={addToCart} />} />
          <Route 
            path="/category/:category" 
            component={({ params }) => (
              <Shop onAddToCart={addToCart} initialCategory={params.category} />
            )} 
          />
          <Route path="/product/:slug" component={() => <ProductDetail onAddToCart={addToCart} />} />
          <Route 
            path="/checkout" 
            component={() => <Checkout cartItems={cartItems} onOrderComplete={handleOrderComplete} />} 
          />
          <Route path="/order-confirmation/:id" component={OrderConfirmation} />
          <Route path="/login" component={Login} />
          <Route path="/signup" component={Signup} />
          <Route path="/admin" component={Admin} />
          <Route path="/account" component={Account} />
          <Route path="/contact" component={Contact} />
          <Route path="/about" component={About} />
          <Route path="/privacy" component={Privacy} />
          <Route path="/custom-order" component={CustomOrder} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
