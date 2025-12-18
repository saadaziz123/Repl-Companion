import { useParams, Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  MapPin,
  Calendar,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { CustomerHeader } from "@/components/customer-header";
import { CustomerFooter } from "@/components/customer-footer";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";

interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string;
  isPriority: boolean;
  deliveryDate: string;
  deliveryTime: string | null;
  deliveryAddress: string;
  specialInstructions: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: string;
    customMessage: string | null;
    cake: { name: string; imageUrl: string | null } | null;
    flavour: { name: string } | null;
    design: { name: string } | null;
  }>;
  customCakeRequest: {
    imageUrl: string | null;
    description: string;
    size: string | null;
    servings: number | null;
  } | null;
  payment: {
    status: string;
    paymentMethod: { name: string } | null;
  } | null;
}

const statusSteps = [
  { key: "pending", label: "Order Placed", icon: Clock },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle },
  { key: "preparing", label: "Preparing", icon: Package },
  { key: "ready", label: "Ready", icon: Package },
  { key: "delivered", label: "Delivered", icon: Truck },
];

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending", color: "bg-yellow-500" },
  confirmed: { label: "Confirmed", color: "bg-blue-500" },
  preparing: { label: "Preparing", color: "bg-purple-500" },
  ready: { label: "Ready", color: "bg-green-500" },
  delivered: { label: "Delivered", color: "bg-green-600" },
  cancelled: { label: "Cancelled", color: "bg-red-500" },
};

function StatusTimeline({ currentStatus }: { currentStatus: string }) {
  if (currentStatus === "cancelled") {
    return (
      <div className="flex items-center gap-3 p-4 bg-destructive/10 rounded-lg">
        <XCircle className="h-6 w-6 text-destructive" />
        <div>
          <p className="font-semibold text-destructive">Order Cancelled</p>
          <p className="text-sm text-muted-foreground">
            This order has been cancelled
          </p>
        </div>
      </div>
    );
  }

  const currentIndex = statusSteps.findIndex((s) => s.key === currentStatus);

  return (
    <div className="space-y-4">
      {statusSteps.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const StepIcon = step.icon;

        return (
          <div key={step.key} className="flex items-center gap-4">
            <div className="relative">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                <StepIcon className="h-5 w-5" />
              </div>
              {index < statusSteps.length - 1 && (
                <div
                  className={`absolute left-1/2 top-10 w-0.5 h-8 -translate-x-1/2 ${
                    index < currentIndex ? "bg-primary" : "bg-muted"
                  }`}
                />
              )}
            </div>
            <div>
              <p
                className={`font-medium ${
                  isCompleted ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                {step.label}
              </p>
              {isCurrent && (
                <p className="text-sm text-primary">Current status</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/login");
    }
  }, [authLoading, isAuthenticated, navigate]);

  const { data: order, isLoading } = useQuery<OrderDetail>({
    queryKey: ["/api/orders", params.id],
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 bg-card">
          <div className="max-w-4xl mx-auto px-4 py-8">
            <Skeleton className="h-8 w-32 mb-8" />
            <div className="grid md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <Skeleton className="h-48" />
                <Skeleton className="h-32" />
              </div>
              <Skeleton className="h-64" />
            </div>
          </div>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Order not found</h1>
            <Link href="/orders">
              <Button data-testid="button-back-to-orders">
                Back to Orders
              </Button>
            </Link>
          </div>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  const status = statusConfig[order.status] || statusConfig.pending;

  return (
    <div className="min-h-screen flex flex-col">
      <CustomerHeader />
      <main className="flex-1 bg-card">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Link href="/orders">
            <Button variant="ghost" className="gap-2 mb-6" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
              Back to Orders
            </Button>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="font-serif text-3xl font-bold">
                Order #{order.orderNumber}
              </h1>
              <p className="text-muted-foreground">
                Placed on{" "}
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <Badge
              variant="secondary"
              className={`${status.color} text-white border-0 text-sm px-4 py-1`}
            >
              {status.label}
            </Badge>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Order Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <StatusTimeline currentStatus={order.status} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Delivery Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {order.deliveryDate}
                      {order.deliveryTime && ` at ${order.deliveryTime}`}
                    </span>
                  </div>
                  <p className="text-muted-foreground">{order.deliveryAddress}</p>
                  {order.specialInstructions && (
                    <div className="pt-2 border-t">
                      <p className="text-sm text-muted-foreground">
                        <strong>Special Instructions:</strong>
                        <br />
                        {order.specialInstructions}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {order.payment && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CreditCard className="h-5 w-5" />
                      Payment
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span>{order.payment.paymentMethod?.name || "N/A"}</span>
                      <Badge
                        variant={
                          order.payment.status === "completed"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {order.payment.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Order Items</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 p-3 bg-background rounded-lg"
                    >
                      <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                        {item.cake?.imageUrl ? (
                          <img
                            src={item.cake.imageUrl}
                            alt={item.cake.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                            No image
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate">
                          {item.cake?.name || "Custom Cake"}
                        </h4>
                        <div className="text-sm text-muted-foreground">
                          {item.flavour && <p>Flavour: {item.flavour.name}</p>}
                          {item.design && <p>Design: {item.design.name}</p>}
                          {item.customMessage && (
                            <p>Message: "{item.customMessage}"</p>
                          )}
                          <p>Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <p className="font-semibold">
                        Rs.{" "}
                        {(
                          Number(item.unitPrice) * item.quantity
                        ).toLocaleString()}
                      </p>
                    </div>
                  ))}

                  {order.customCakeRequest && (
                    <div className="p-3 bg-background rounded-lg">
                      <div className="flex gap-4">
                        {order.customCakeRequest.imageUrl && (
                          <div className="w-24 h-24 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                            <img
                              src={order.customCakeRequest.imageUrl}
                              alt="Custom design"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <h4 className="font-medium mb-1">Custom Cake Request</h4>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {order.customCakeRequest.description}
                          </p>
                          {order.customCakeRequest.size && (
                            <p className="text-sm text-muted-foreground">
                              Size: {order.customCakeRequest.size}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <Separator />

                  <div className="space-y-2">
                    {order.isPriority && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Priority Fee</span>
                        <span>Included</span>
                      </div>
                    )}
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-primary">
                        Rs. {Number(order.totalAmount).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {order.isPriority && (
                <Badge variant="outline" className="w-full justify-center py-2">
                  Priority Order - Express Delivery
                </Badge>
              )}
            </div>
          </div>
        </div>
      </main>
      <CustomerFooter />
    </div>
  );
}
