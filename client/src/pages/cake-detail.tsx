import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Minus, Plus, ShoppingCart, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CustomerHeader } from "@/components/customer-header";
import { CustomerFooter } from "@/components/customer-footer";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import type { Cake, Flavour, Design, Category } from "@shared/schema";

export default function CakeDetailPage() {
  const params = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [quantity, setQuantity] = useState(1);
  const [selectedFlavour, setSelectedFlavour] = useState<string>("");
  const [selectedDesign, setSelectedDesign] = useState<string>("");
  const [customMessage, setCustomMessage] = useState("");

  const { data: cake, isLoading: cakeLoading } = useQuery<Cake>({
    queryKey: ["/api/cakes", params.id],
  });

  const { data: flavours } = useQuery<Flavour[]>({
    queryKey: ["/api/flavours"],
  });

  const { data: designs } = useQuery<Design[]>({
    queryKey: ["/api/designs"],
  });

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const activeFlavours = flavours?.filter((f) => f.isActive) || [];
  const activeDesigns = designs?.filter((d) => d.isActive) || [];

  const category = categories?.find((c) => c.id === cake?.categoryId);

  const selectedFlavourData = activeFlavours.find((f) => f.id === selectedFlavour);
  const selectedDesignData = activeDesigns.find((d) => d.id === selectedDesign);

  const basePrice = cake ? Number(cake.basePrice) : 0;
  const flavourModifier = selectedFlavourData
    ? Number(selectedFlavourData.priceModifier)
    : 0;
  const designModifier = selectedDesignData
    ? Number(selectedDesignData.priceModifier)
    : 0;
  const unitPrice = basePrice + flavourModifier + designModifier;
  const totalPrice = unitPrice * quantity;

  const handleAddToCheckout = () => {
    if (!isAuthenticated) {
      toast({
        title: "Please sign in",
        description: "You need to sign in to place an order",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    const orderItem = {
      cakeId: cake?.id,
      cakeName: cake?.name,
      cakeImage: cake?.imageUrl,
      flavourId: selectedFlavour || null,
      flavourName: selectedFlavourData?.name || null,
      designId: selectedDesign || null,
      designName: selectedDesignData?.name || null,
      quantity,
      unitPrice,
      customMessage: customMessage || null,
    };

    const existingCart = JSON.parse(localStorage.getItem("cart") || "[]");
    existingCart.push(orderItem);
    localStorage.setItem("cart", JSON.stringify(existingCart));

    toast({
      title: "Added to cart",
      description: `${cake?.name} has been added to your order`,
    });

    navigate("/checkout");
  };

  if (cakeLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <Skeleton className="h-8 w-32 mb-8" />
            <div className="grid lg:grid-cols-2 gap-8">
              <Skeleton className="aspect-square rounded-lg" />
              <div className="space-y-4">
                <Skeleton className="h-10 w-3/4" />
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            </div>
          </div>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  if (!cake) {
    return (
      <div className="min-h-screen flex flex-col">
        <CustomerHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Cake not found</h1>
            <Link href="/cakes">
              <Button data-testid="button-back-to-cakes">
                Back to Cakes
              </Button>
            </Link>
          </div>
        </main>
        <CustomerFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <CustomerHeader />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <Link href="/cakes">
            <Button variant="ghost" className="gap-2 mb-6" data-testid="button-back">
              <ArrowLeft className="h-4 w-4" />
              Back to Cakes
            </Button>
          </Link>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            <div className="space-y-4">
              <div className="aspect-square relative overflow-hidden rounded-lg bg-muted">
                {cake.imageUrl ? (
                  <img
                    src={cake.imageUrl}
                    alt={cake.name}
                    className="w-full h-full object-cover"
                    data-testid="img-cake"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-muted-foreground">No image available</span>
                  </div>
                )}
                {cake.isFeatured && (
                  <Badge className="absolute top-4 left-4">Featured</Badge>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div>
                {category && (
                  <Link href={`/cakes?category=${category.id}`}>
                    <Badge variant="secondary" className="mb-2">
                      {category.name}
                    </Badge>
                  </Link>
                )}
                <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2" data-testid="text-cake-name">
                  {cake.name}
                </h1>
                <p className="text-3xl font-bold text-primary" data-testid="text-cake-price">
                  Rs. {basePrice.toLocaleString()}
                </p>
              </div>

              {cake.description && (
                <p className="text-muted-foreground leading-relaxed" data-testid="text-cake-description">
                  {cake.description}
                </p>
              )}

              <Card>
                <CardContent className="p-6 space-y-4">
                  {activeFlavours.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="flavour">Select Flavour</Label>
                      <Select value={selectedFlavour} onValueChange={setSelectedFlavour}>
                        <SelectTrigger id="flavour" data-testid="select-flavour">
                          <SelectValue placeholder="Choose a flavour" />
                        </SelectTrigger>
                        <SelectContent>
                          {activeFlavours.map((flavour) => (
                            <SelectItem key={flavour.id} value={flavour.id}>
                              {flavour.name}
                              {Number(flavour.priceModifier) > 0 && (
                                <span className="text-muted-foreground ml-2">
                                  (+Rs. {Number(flavour.priceModifier).toLocaleString()})
                                </span>
                              )}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {activeDesigns.length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="design">Select Design Style</Label>
                      <Select value={selectedDesign} onValueChange={setSelectedDesign}>
                        <SelectTrigger id="design" data-testid="select-design">
                          <SelectValue placeholder="Choose a design" />
                        </SelectTrigger>
                        <SelectContent>
                          {activeDesigns.map((design) => (
                            <SelectItem key={design.id} value={design.id}>
                              {design.name}
                              {Number(design.priceModifier) > 0 && (
                                <span className="text-muted-foreground ml-2">
                                  (+Rs. {Number(design.priceModifier).toLocaleString()})
                                </span>
                              )}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="message">Custom Message (Optional)</Label>
                    <Textarea
                      id="message"
                      placeholder="Write a message on the cake..."
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      className="resize-none"
                      data-testid="input-custom-message"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Quantity</Label>
                    <div className="flex items-center gap-4">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                        data-testid="button-decrease-quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      <span className="text-xl font-semibold w-12 text-center" data-testid="text-quantity">
                        {quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setQuantity(quantity + 1)}
                        data-testid="button-increase-quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="border-t pt-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-lg">Total</span>
                  <span className="text-2xl font-bold text-primary" data-testid="text-total-price">
                    Rs. {totalPrice.toLocaleString()}
                  </span>
                </div>
                <Button
                  size="lg"
                  className="w-full gap-2"
                  onClick={handleAddToCheckout}
                  data-testid="button-add-to-cart"
                >
                  <ShoppingCart className="h-5 w-5" />
                  Add to Order
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
      <CustomerFooter />
    </div>
  );
}
