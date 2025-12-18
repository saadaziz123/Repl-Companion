import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { Package, Clock, CheckCircle, XCircle, Truck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerHeader } from "@/components/customer-header";
import { CustomerFooter } from "@/components/customer-footer";
import { useAuth } from "@/lib/auth";
import type { Order } from "@shared/schema";
import { useEffect } from "react";

const statusConfig: Record<
  string,
  { label: string; color: string; icon: typeof Package }
> = {
  pending: { label: "Pending", color: "bg-yellow-500", icon: Clock },
  confirmed: { label: "Confirmed", color: "bg-blue-500", icon: CheckCircle },
  preparing: { label: "Preparing", color: "bg-purple-500", icon: Package },
  ready: { label: "Ready", color: "bg-green-500", icon: CheckCircle },
  delivered: { label: "Delivered", color: "bg-green-600", icon: Truck },
  cancelled: { label: "Cancelled", color: "bg-red-500", icon: XCircle },
};

function OrderCard({ order }: { order: Order }) {
  const status = statusConfig[order.status] || statusConfig.pending;
  const StatusIcon = status.icon;

  return (
    <Link href={`/orders/${order.id}`}>
      <Card className="hover-elevate cursor-pointer" data-testid={`card-order-${order.id}`}>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h3 className="font-semibold text-lg">
                  Order #{order.orderNumber}
                </h3>
                <Badge
                  variant="secondary"
                  className={`${status.color} text-white border-0`}
                >
                  <StatusIcon className="h-3 w-3 mr-1" />
                  {status.label}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Delivery: {order.deliveryDate}
                {order.deliveryTime && ` at ${order.deliveryTime}`}
              </p>
              <p className="text-sm text-muted-foreground truncate max-w-sm">
                {order.deliveryAddress}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-lg font-bold text-primary">
                  Rs. {Number(order.totalAmount).toLocaleString()}
                </p>
                {order.isPriority && (
                  <Badge variant="outline" className="mt-1">
                    Priority
                  </Badge>
                )}
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground" />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function OrdersSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <Card key={i}>
          <CardContent className="p-6">
            <div className="flex justify-between">
              <div className="space-y-2">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
              <div className="text-right space-y-2">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const [, navigate] = useLocation();
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/login");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/orders/my"],
    enabled: isAuthenticated,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">Loading...</div>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <CustomerHeader />
      <main className="flex-1 bg-card">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">
              My Orders
            </h1>
            <p className="text-muted-foreground">
              Track and manage your cake orders
            </p>
          </div>

          {isLoading ? (
            <OrdersSkeleton />
          ) : !orders || orders.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">No orders yet</h2>
                <p className="text-muted-foreground mb-6">
                  Start ordering delicious cakes for your special moments
                </p>
                <Link href="/cakes">
                  <Button data-testid="button-browse-cakes">
                    Browse Cakes
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>
          )}
        </div>
      </main>
      <CustomerFooter />
    </div>
  );
}
