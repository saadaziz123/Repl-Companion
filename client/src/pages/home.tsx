import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Star, Clock, Award, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerHeader } from "@/components/customer-header";
import { CustomerFooter } from "@/components/customer-footer";
import type { Category, Cake } from "@shared/schema";
import heroImage from "@assets/generated_images/elegant_celebration_cake_hero.png";

const features = [
  {
    icon: Award,
    title: "Premium Quality",
    description: "Only the finest ingredients for your special moments",
  },
  {
    icon: Clock,
    title: "Fresh Daily",
    description: "Baked fresh every day with love and care",
  },
  {
    icon: Truck,
    title: "Fast Delivery",
    description: "Same-day delivery available for urgent orders",
  },
];

function HeroSection() {
  return (
    <section className="relative min-h-[500px] md:min-h-[600px] flex items-center overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${heroImage})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-20">
        <div className="max-w-2xl space-y-6">
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
            Crafting Sweet
            <br />
            <span className="text-primary-foreground">Memories</span>
          </h1>
          <p className="text-lg md:text-xl text-white/90 leading-relaxed">
            From birthdays to weddings, we create beautiful, delicious cakes that
            make your celebrations unforgettable.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <Link href="/cakes">
              <Button size="lg" className="gap-2" data-testid="button-browse-cakes">
                Browse Cakes
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/custom-cake">
              <Button
                size="lg"
                variant="outline"
                className="bg-white/10 backdrop-blur-md border-white/30 text-white"
                data-testid="button-custom-order"
              >
                Custom Order
              </Button>
            </Link>
          </div>
          <div className="flex items-center gap-6 pt-6 text-white/80">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">4.9 Rating</span>
            </div>
            <div className="text-sm">500+ Happy Customers</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  return (
    <section className="py-16 bg-card">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="flex items-start gap-4 p-6 rounded-lg bg-background"
            >
              <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoriesSection() {
  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  if (isLoading) {
    return (
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-center mb-12">
            Shop by Category
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-[4/3] rounded-lg" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  const activeCategories = categories?.filter((c) => c.isActive) || [];

  if (activeCategories.length === 0) {
    return null;
  }

  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4">
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-center mb-12">
          Shop by Category
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeCategories.map((category) => (
            <Link key={category.id} href={`/cakes?category=${category.id}`}>
              <Card
                className="group overflow-visible cursor-pointer hover-elevate"
                data-testid={`card-category-${category.id}`}
              >
                <div className="aspect-[4/3] relative overflow-hidden rounded-t-lg">
                  {category.imageUrl ? (
                    <img
                      src={category.imageUrl}
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <span className="text-muted-foreground">No image</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="font-serif text-xl font-semibold text-white">
                      {category.name}
                    </h3>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedCakesSection() {
  const { data: cakes, isLoading } = useQuery<Cake[]>({
    queryKey: ["/api/cakes/featured"],
  });

  if (isLoading) {
    return (
      <section className="py-16 bg-card">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-center mb-12">
            Featured Cakes
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-4">
                <Skeleton className="aspect-[4/3] rounded-lg" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/4" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const featuredCakes = cakes?.filter((c) => c.isAvailable) || [];

  if (featuredCakes.length === 0) {
    return null;
  }

  return (
    <section className="py-16 bg-card">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-bold">
            Featured Cakes
          </h2>
          <Link href="/cakes">
            <Button variant="ghost" className="gap-2" data-testid="link-view-all-cakes">
              View All
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredCakes.slice(0, 6).map((cake) => (
            <Link key={cake.id} href={`/cakes/${cake.id}`}>
              <Card
                className="group overflow-visible cursor-pointer hover-elevate"
                data-testid={`card-cake-${cake.id}`}
              >
                <div className="aspect-[4/3] relative overflow-hidden rounded-t-lg">
                  {cake.imageUrl ? (
                    <img
                      src={cake.imageUrl}
                      alt={cake.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted flex items-center justify-center">
                      <span className="text-muted-foreground">No image</span>
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-1">{cake.name}</h3>
                  <p className="text-xl font-bold text-primary">
                    Rs. {Number(cake.basePrice).toLocaleString()}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-20 bg-primary">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h2 className="font-serif text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
          Have a Custom Design in Mind?
        </h2>
        <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
          Share your vision with us and we'll bring it to life. Upload a reference
          image and describe your dream cake.
        </p>
        <Link href="/custom-cake">
          <Button
            size="lg"
            variant="secondary"
            className="gap-2"
            data-testid="button-start-custom-order"
          >
            Start Custom Order
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <CustomerHeader />
      <main className="flex-1">
        <HeroSection />
        <FeaturesSection />
        <CategoriesSection />
        <FeaturedCakesSection />
        <CTASection />
      </main>
      <CustomerFooter />
    </div>
  );
}
