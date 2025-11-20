import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatDistanceToNow } from "date-fns";
import { Package, User as UserIcon, Mail, Phone, MapPin } from "lucide-react";
import type { Order, User } from "@shared/schema";

export default function Account() {
  const { user, isLoading: authLoading } = useAuth();
  const currentUser = user as User | undefined;

  const { data: orders, isLoading: ordersLoading } = useQuery<Order[]>({
    queryKey: ["/api/user/orders"],
    enabled: !!currentUser && !authLoading,
  });

  const isLoading = authLoading || ordersLoading;

  const formatPrice = (price: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(parseFloat(price));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'processing':
        return 'secondary';
      case 'pending':
        return 'outline';
      default:
        return 'outline';
    }
  };

  // Show loading state while auth is resolving
  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="h-10 w-48 bg-muted animate-pulse rounded-md mb-8" />
          <Card className="mb-8">
            <CardHeader>
              <div className="h-6 w-40 bg-muted animate-pulse rounded-md" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-4 w-64 bg-muted animate-pulse rounded-md" />
              <div className="h-4 w-48 bg-muted animate-pulse rounded-md" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Show auth required if not authenticated after loading
  if (!currentUser) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please log in to view your account</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-4xl font-serif mb-8" data-testid="heading-account">My Account</h1>

        {/* Profile Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserIcon className="h-5 w-5" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span data-testid="text-user-email">{currentUser.email}</span>
            </div>
            {currentUser.firstName && currentUser.lastName && (
              <div className="flex items-center gap-3">
                <UserIcon className="h-4 w-4 text-muted-foreground" />
                <span data-testid="text-user-name">{currentUser.firstName} {currentUser.lastName}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Order History
            </CardTitle>
            <CardDescription>
              {orders && orders.length > 0
                ? `You have ${orders.length} order${orders.length === 1 ? '' : 's'}`
                : 'No orders yet'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-32 bg-muted animate-pulse rounded-md" />
                ))}
              </div>
            ) : orders && orders.length > 0 ? (
              <div className="space-y-6">
                {orders.map((order, index) => (
                  <div key={order.id}>
                    {index > 0 && <Separator className="my-6" />}
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium" data-testid={`text-order-id-${order.id}`}>
                              Order #{order.id.slice(0, 8)}
                            </span>
                            <Badge variant={getStatusColor(order.status)} data-testid={`badge-status-${order.id}`}>
                              {order.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground" data-testid={`text-order-date-${order.id}`}>
                            Placed {formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold" data-testid={`text-order-total-${order.id}`}>
                            {formatPrice(order.total)}
                          </p>
                        </div>
                      </div>

                      <div className="bg-muted/50 rounded-md p-4 space-y-2">
                        <div className="flex items-start gap-2">
                          <UserIcon className="h-4 w-4 mt-0.5 text-muted-foreground" />
                          <div className="text-sm">
                            <p className="font-medium">{order.customerName}</p>
                            <p className="text-muted-foreground">{order.customerEmail}</p>
                            <p className="text-muted-foreground">{order.customerPhone}</p>
                          </div>
                        </div>
                        <Separator />
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                          <div className="text-sm text-muted-foreground">
                            <p>{order.shippingAddress}</p>
                            <p>{order.city}, {order.state} {order.zipCode}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No orders yet</p>
                <p className="text-sm text-muted-foreground mt-2">
                  When you place an order, it will appear here
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
