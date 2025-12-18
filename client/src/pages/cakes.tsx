import { useState } from "react";
import { Link, useSearch } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Search, Filter, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CustomerHeader } from "@/components/customer-header";
import { CustomerFooter } from "@/components/customer-footer";
import type { Category, Cake } from "@shared/schema";

function CakeCard({ cake }: { cake: Cake }) {
  return (
    <Link href={`/cakes/${cake.id}`}>
      <Card
        className="group overflow-visible cursor-pointer hover-elevate h-full"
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
          {cake.isFeatured && (
            <Badge className="absolute top-3 left-3" variant="default">
              Featured
            </Badge>
          )}
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg mb-2 line-clamp-1">{cake.name}</h3>
          {cake.description && (
            <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
              {cake.description}
            </p>
          )}
          <div className="flex items-center justify-between gap-2">
            <p className="text-xl font-bold text-primary">
              Rs. {Number(cake.basePrice).toLocaleString()}
            </p>
            <Button size="sm" data-testid={`button-view-cake-${cake.id}`}>
              View
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function CakeGridSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="aspect-[4/3] rounded-lg" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <div className="flex justify-between">
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function CakesPage() {
  const searchParams = useSearch();
  const urlParams = new URLSearchParams(searchParams);
  const categoryFromUrl = urlParams.get("category") || "";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl);
  const [sortBy, setSortBy] = useState("name");

  const { data: categories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: cakes, isLoading } = useQuery<Cake[]>({
    queryKey: ["/api/cakes"],
  });

  const activeCategories = categories?.filter((c) => c.isActive) || [];

  const filteredCakes = (cakes || [])
    .filter((cake) => cake.isAvailable)
    .filter((cake) => {
      if (searchQuery) {
        return cake.name.toLowerCase().includes(searchQuery.toLowerCase());
      }
      return true;
    })
    .filter((cake) => {
      if (selectedCategory) {
        return cake.categoryId === selectedCategory;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "price-low") {
        return Number(a.basePrice) - Number(b.basePrice);
      }
      if (sortBy === "price-high") {
        return Number(b.basePrice) - Number(a.basePrice);
      }
      return a.name.localeCompare(b.name);
    });

  const selectedCategoryName = activeCategories.find(
    (c) => c.id === selectedCategory
  )?.name;

  return (
    <div className="min-h-screen flex flex-col">
      <CustomerHeader />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">
              {selectedCategoryName || "All Cakes"}
            </h1>
            <p className="text-muted-foreground">
              Browse our delicious collection of freshly baked cakes
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search cakes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="input-search-cakes"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[180px]" data-testid="select-category">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {activeCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[150px]" data-testid="select-sort">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {(searchQuery || selectedCategory) && (
            <div className="flex flex-wrap gap-2 mb-6">
              {selectedCategory && selectedCategoryName && (
                <Badge variant="secondary" className="gap-1">
                  Category: {selectedCategoryName}
                  <button
                    onClick={() => setSelectedCategory("")}
                    className="ml-1"
                    data-testid="button-clear-category"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="gap-1">
                  Search: {searchQuery}
                  <button
                    onClick={() => setSearchQuery("")}
                    className="ml-1"
                    data-testid="button-clear-search"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              )}
            </div>
          )}

          {isLoading ? (
            <CakeGridSkeleton />
          ) : filteredCakes.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg mb-4">
                No cakes found matching your criteria
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("");
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCakes.map((cake) => (
                <CakeCard key={cake.id} cake={cake} />
              ))}
            </div>
          )}
        </div>
      </main>
      <CustomerFooter />
    </div>
  );
}
