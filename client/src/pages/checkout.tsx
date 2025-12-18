import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Trash2, Calendar, Clock, MapPin, CreditCard, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerHeader } from "@/components/customer-header";
import { CustomerFooter } from "@/components/customer-footer";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { PaymentMethod, SystemSettings } from "@shared/schema";

interface CartItem {
  cakeId: string;
  cakeName: string;
  cakeImage: string | null;
  flavourId: string | null;
  flavourName: string | null;
  designId: string | null;
  designName: string | null;
  quantity: number;
  unitPrice: number;
  customMessage: string | null;
}

interface CustomCakeRequest {
  type: "custom";
  imagePreview: string | null;
  description: string;
  size: string;
  servings: number | null;
  specialInstructions: string;
}

export default function CheckoutPage() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [customRequest, setCustomRequest] = useState<CustomCakeRequest | null>(null);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [isPriority, setIsPriority] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");

  const { data: paymentMethods, isLoading: paymentLoading } = useQuery<PaymentMethod[]>({
    queryKey: ["/api/payment-methods"],
  });

  const { data: settings } = useQuery<SystemSettings>({
    queryKey: ["/api/settings"],
  });

  const activePaymentMethods = paymentMethods?.filter((p) => p.isActive) || [];
  const priorityFee = settings ? Number(settings.priorityOrderFee) : 500;

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    const savedCart = localStorage.getItem("cart");
    const savedCustomRequest = localStorage.getItem("customCakeRequest");

    if (savedCart) {
      setCartItems(JSON.parse(savedCart));
    }
    if (savedCustomRequest) {
      setCustomRequest(JSON.parse(savedCustomRequest));
    }
  }, [isAuthenticated, navigate]);

  const removeCartItem = (index: number) => {
    const newCart = cartItems.filter((_, i) => i !== index);
    setCartItems(newCart);
    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  const clearCustomRequest = () => {
    setCustomRequest(null);
    localStorage.removeItem("customCakeRequest");
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const customEstimate = customRequest ? 3000 : 0;
  const priorityTotal = isPriority ? priorityFee : 0;
  const total = subtotal + customEstimate + priorityTotal;

  const orderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      return apiRequest("POST", "/api/orders", orderData);
    },
    onSuccess: async (response) => {
      const order = await response.json();
      localStorage.removeItem("cart");
      localStorage.removeItem("customCakeRequest");
      toast({
        title: "Order placed successfully!",
        description: `Your order #${order.orderNumber} has been placed.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      navigate(`/orders/${order.id}`);
    },
    onError: () => {
      toast({
        title: "Order failed",
        description: "There was an error placing your order. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePlaceOrder = () => {
    if (!deliveryDate) {
      toast({
        title: "Delivery date required",
        description: "Please select a delivery date",
        variant: "destructive",
      });
      return;
    }

    if (!deliveryAddress.trim()) {
      toast({
        title: "Delivery address required",
        description: "Please enter your delivery address",
        variant: "destructive",
      });
      return;
    }

    if (!selectedPaymentMethod) {
      toast({
        title: "Payment method required",
        description: "Please select a payment method",
        variant: "destructive",
      });
      return;
    }

    if (cartItems.length === 0 && !customRequest) {
      toast({
        title: "Cart is empty",
        description: "Please add items to your cart before checking out",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      customerId: user?.id,
      status: "pending",
      totalAmount: total.toString(),
      isPriority,
      deliveryDate,
      deliveryTime: deliveryTime || null,
      deliveryAddress,
      specialInstructions: specialInstructions || null,
      items: cartItems.map((item) => ({
        cakeId: item.cakeId,
        flavourId: item.flavourId,
        designId: item.designId,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toString(),
        customMessage: item.customMessage,
      })),
      customCakeRequest: customRequest
        ? {
            imageUrl: customRequest.imagePreview,
            description: customRequest.description,
            size: customRequest.size,
            servings: customRequest.servings,
          }
        : null,
      paymentMethodId: selectedPaymentMethod,
    };

    orderMutation.mutate(orderData);
  };

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split("T")[0];

  if (cartItems.length === 0 && !customRequest) {
    return (
      <div className="min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold">Your cart is empty</h1>
            <p className="text-muted-foreground">
              Add some delicious cakes to get started
            </p>
            <Button onClick={() => navigate("/cakes")} data-testid="button-browse-cakes">
              Browse Cakes
            </Button>
          </div>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <CustomerHeader />
      <main className="flex-1 bg-card">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Button
            variant="ghost"
            className="gap-2 mb-6"
            onClick={() => navigate("/cakes")}
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Button>

          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-8">
            Checkout
          </h1>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {cartItems.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Order Items</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {cartItems.map((item, index) => (
                      <div
                        key={index}
                        className="flex gap-4 p-4 bg-background rounded-lg"
                      >
                        <div className="w-20 h-20 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                          {item.cakeImage ? (
                            <img
                              src={item.cakeImage}
                              alt={item.cakeName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                              No image
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{item.cakeName}</h3>
                          <div className="text-sm text-muted-foreground space-y-1">
                            {item.flavourName && <p>Flavour: {item.flavourName}</p>}
                            {item.designName && <p>Design: {item.designName}</p>}
                            {item.customMessage && (
                              <p>Message: "{item.customMessage}"</p>
                            )}
                            <p>Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <div className="text-right space-y-2">
                          <p className="font-semibold">
                            Rs. {(item.unitPrice * item.quantity).toLocaleString()}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => removeCartItem(index)}
                            data-testid={`button-remove-item-${index}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {customRequest && (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-4">
                    <CardTitle>Custom Cake Request</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={clearCustomRequest}
                      data-testid="button-remove-custom"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Remove
                    </Button>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-4">
                      {customRequest.imagePreview && (
                        <div className="w-32 h-32 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                          <img
                            src={customRequest.imagePreview}
                            alt="Custom design"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 space-y-2">
                        <p className="font-medium">Description:</p>
                        <p className="text-sm text-muted-foreground">
                          {customRequest.description}
                        </p>
                        {customRequest.size && (
                          <p className="text-sm">
                            <span className="text-muted-foreground">Size:</span>{" "}
                            {customRequest.size}
                          </p>
                        )}
                        {customRequest.servings && (
                          <p className="text-sm">
                            <span className="text-muted-foreground">Servings:</span>{" "}
                            {customRequest.servings}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-4">
                      Estimated price: Rs. {customEstimate.toLocaleString()}
                      <br />
                      Final price will be confirmed after review.
                    </p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5" />
                    Delivery Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date">
                        Delivery Date <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="date"
                        type="date"
                        min={minDateStr}
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        data-testid="input-delivery-date"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time">Preferred Time</Label>
                      <Input
                        id="time"
                        type="time"
                        value={deliveryTime}
                        onChange={(e) => setDeliveryTime(e.target.value)}
                        data-testid="input-delivery-time"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">
                      Delivery Address <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="address"
                      placeholder="Enter your complete delivery address..."
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="resize-none"
                      data-testid="input-delivery-address"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instructions">Special Instructions</Label>
                    <Textarea
                      id="instructions"
                      placeholder="Any special delivery instructions..."
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      className="resize-none"
                      data-testid="input-special-instructions"
                    />
                  </div>
                  <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                    <Checkbox
                      id="priority"
                      checked={isPriority}
                      onCheckedChange={(checked) =>
                        setIsPriority(checked as boolean)
                      }
                      data-testid="checkbox-priority"
                    />
                    <div className="flex-1">
                      <Label htmlFor="priority" className="font-medium cursor-pointer">
                        Priority Order (+Rs. {priorityFee.toLocaleString()})
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Get your order delivered within 24 hours
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {paymentLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-16 w-full" />
                      ))}
                    </div>
                  ) : activePaymentMethods.length === 0 ? (
                    <p className="text-muted-foreground">
                      No payment methods available. Please try again later.
                    </p>
                  ) : (
                    <RadioGroup
                      value={selectedPaymentMethod}
                      onValueChange={setSelectedPaymentMethod}
                      className="space-y-3"
                    >
                      {activePaymentMethods.map((method) => (
                        <div key={method.id}>
                          <Label
                            htmlFor={method.id}
                            className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer hover-elevate"
                          >
                            <RadioGroupItem
                              value={method.id}
                              id={method.id}
                              data-testid={`radio-payment-${method.id}`}
                            />
                            <div className="flex-1">
                              <p className="font-medium">{method.name}</p>
                              {method.accountDetails && (
                                <p className="text-sm text-muted-foreground">
                                  {method.accountDetails}
                                </p>
                              )}
                            </div>
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-24">
                <Card>
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      {cartItems.length > 0 && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span>Rs. {subtotal.toLocaleString()}</span>
                        </div>
                      )}
                      {customRequest && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">
                            Custom Cake (Est.)
                          </span>
                          <span>Rs. {customEstimate.toLocaleString()}</span>
                        </div>
                      )}
                      {isPriority && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Priority Fee</span>
                          <span>Rs. {priorityFee.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total</span>
                        <span className="text-primary">
                          Rs. {total.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <Button
                      size="lg"
                      className="w-full"
                      onClick={handlePlaceOrder}
                      disabled={orderMutation.isPending}
                      data-testid="button-place-order"
                    >
                      {orderMutation.isPending ? "Placing Order..." : "Place Order"}
                    </Button>
                    <p className="text-xs text-center text-muted-foreground">
                      By placing this order, you agree to our terms and conditions
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </main>
      <CustomerFooter />
    </div>
  );
}
