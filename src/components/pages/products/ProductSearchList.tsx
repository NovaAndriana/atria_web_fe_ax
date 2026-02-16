"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Filter, X, Star, Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import ProductGrid from "./ProductGrid";
import ProductPagination from "./ProductPagination";
import { getProductSearch } from "@/lib/api/product/product-api";
import { TProduct } from "@/lib/api/product/product-schema";
import { useStoreStore } from "@/stores/store";
import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";

type TFilters = {
  productName: string;
  sortBy: string;
  priceRange: [number, number];
  inStock: boolean;
  minRating: number;
  limit: number;
};

type TProductPage = {
  data: TProduct[];
  pagination: {
    hasNextPage: boolean;
    currentPage: number;
    totalPages: number;
    totalProducts: number;
  };
};

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "rating_desc", label: "Customer Rating" },
];

const RATING_OPTIONS = [
  { value: 4, label: "4+" },
  { value: 3, label: "3+" },
  { value: 2, label: "2+" },
  { value: 1, label: "1+" },
];

const INITIAL_FILTERS: TFilters = {
  productName: "",
  sortBy: "featured",
  priceRange: [0, 99000000],
  inStock: false,
  minRating: 0,
  limit: 15,
};

const FilterSidebar = ({
  filters,
  onFilterChange,
  onClearFilters,
}: {
  filters: TFilters;
  onFilterChange: (newFilters: Partial<TFilters>) => void;
  onClearFilters: () => void;
}) => {
  const tl = useTranslations();
  const [localPrice, setLocalPrice] = useState(filters.priceRange);
  const [localProductName, setLocalProductName] = useState(filters.productName);

  useEffect(() => {
    setLocalPrice(filters.priceRange);
  }, [filters.priceRange]);

  useEffect(() => {
    setLocalProductName(filters.productName);
  }, [filters.productName]);

  const handleProductNameSearch = useCallback(() => {
    onFilterChange({ productName: encodeURIComponent(localProductName) });
  }, [localProductName, onFilterChange]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleProductNameSearch();
    }
  };

  const handleRatingChange = useCallback(
    (value: number) => {
      onFilterChange({ minRating: filters.minRating === value ? 0 : value });
    },
    [onFilterChange, filters.minRating]
  );
  const handlePriceCommit = useCallback(
    (value: [number, number]) => onFilterChange({ priceRange: value }),
    [onFilterChange]
  );
  const handleStockChange = useCallback(
    (checked: boolean) => onFilterChange({ inStock: checked }),
    [onFilterChange]
  );

  return (
    <aside>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold">
          {tl("Pages.products.filterSidebar.title")}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          className="text-xs"
          onClick={onClearFilters}
        >
          {tl("Pages.products.filterSidebar.clear")}
        </Button>
      </div>
      <div className="space-y-6">
        <div>
          <h4 className="font-medium mb-2">
            {tl("Pages.products.filterSidebar.productName")}
          </h4>
          <div className="relative flex items-center">
            <Input
              placeholder="Search..."
              className="pr-10"
              value={localProductName}
              onChange={(e) => setLocalProductName(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0"
              onClick={handleProductNameSearch}
              aria-label="Search"
            >
              <Search className="h-5 w-5 text-muted-foreground" />
            </Button>
          </div>
        </div>
        <Separator />
        <div>
          <h4 className="font-medium mb-3">Rating</h4>
          <div className="flex flex-wrap gap-2">
            {RATING_OPTIONS.map((option) => (
              <Button
                key={option.value}
                variant={"blank"}
                size="sm"
                onClick={() => handleRatingChange(option.value)}
                className={cn(
                  "flex items-center gap-1 border transition-none",
                  filters.minRating === option.value
                    ? "bg-black text-white hover:bg-black/80"
                    : "bg-white text-black hover:bg-black/5"
                )}
              >
                {option.label}
                <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
              </Button>
            ))}
          </div>
        </div>
        <Separator />
        <div className="space-y-3">
          <h4 className="font-medium">
            {tl("Pages.products.filterSidebar.priceRange")}
          </h4>
          <Slider
            value={localPrice}
            onValueChange={(value) => setLocalPrice(value as [number, number])}
            onValueCommit={handlePriceCommit}
            max={99000000}
            step={10000}
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(localPrice[0])}
            </span>
            <span>
              {new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(localPrice[1])}
            </span>
          </div>
        </div>
        <Separator />
        <div className="space-y-3">
          <h4 className="font-medium">
            {tl("Pages.products.filterSidebar.availability")}
          </h4>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="in-stock"
              checked={filters.inStock}
              onCheckedChange={handleStockChange}
            />
            <Label htmlFor="in-stock">In Stock</Label>
          </div>
        </div>
      </div>
    </aside>
  );
};

// --- MAIN COMPONENT ---
export default function ProductSearchList({
  className = "",
  searchQuery,
}: {
  className?: string;
  searchQuery: string;
}) {
  const { data: userSession } = useSession();
  const { selectedStore } = useStoreStore();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const displayQuery = searchParams.get("q") ?? searchQuery;

  const searchFilters = React.useMemo(() => {
    const priceRangeParam =
      searchParams.get("price")?.split("-").map(Number) ||
      INITIAL_FILTERS.priceRange;
    return {
      productName: searchParams.get("q") || "",
      sortBy: searchParams.get("sort") || INITIAL_FILTERS.sortBy,
      priceRange: [priceRangeParam[0], priceRangeParam[1]] as [number, number],
      inStock: searchParams.get("stock") === "true",
      minRating:
        Number(searchParams.get("rating")) || INITIAL_FILTERS.minRating,
      limit: Number(searchParams.get("limit")) || INITIAL_FILTERS.limit,
    };
  }, [searchParams]);

  const currentPage = Number(searchParams.get("page") || "1");
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  const handleUpdateFilters = useCallback(
    (newFilters: Partial<TFilters>) => {
      const params = new URLSearchParams(searchParams);
      Object.entries(newFilters).forEach(([key, value]) => {
        const paramMap: Record<string, string> = {
          productName: "q",
          sortBy: "sort",
          priceRange: "price",
          inStock: "stock",
          minRating: "rating",
          limit: "limit",
        };
        const paramKey = paramMap[key];
        const defaultValue = INITIAL_FILTERS[key as keyof TFilters];

        if (
          JSON.stringify(value) === JSON.stringify(defaultValue) ||
          value === ""
        ) {
          params.delete(paramKey);
        } else {
          let paramValue;
          if (key === "priceRange") {
            paramValue = (value as [number, number]).join("-");
          } else {
            paramValue = String(value);
          }
          params.set(paramKey, paramValue);
        }
      });
      params.delete("page");
      router.push(`${pathname}?${params.toString()}`);
    },
    [searchParams, router, pathname]
  );

  const handleClearFilters = useCallback(() => {
    const qParam = searchParams.get("q");
    const newParams = new URLSearchParams();
    if (qParam) {
      newParams.set("q", qParam);
    }
    const search = newParams.toString();
    const query = search ? `?${search}` : "";

    router.push(`${pathname}${query}`);
  }, [router, pathname, searchParams]);

  const { data, isLoading, isError, error, refetch } = useQuery<
    TProductPage,
    Error
  >({
    queryKey: [
      "product-search",
      currentPage,
      userSession?.user?.id,
      searchFilters,
      selectedStore.no,
    ],
    queryFn: () =>
      getProductSearch({
        value: searchFilters.productName,
        storeNo: selectedStore.no ? selectedStore.no.toString() : "221003",
        cursor: currentPage.toString(),
        limit: searchFilters.limit.toString(),
        minRating: searchFilters.minRating.toString(),
        priceRange: `${searchFilters.priceRange[0]}-${searchFilters.priceRange[1]}`,
        sortBy: searchFilters.sortBy === "featured" ? "" : searchFilters.sortBy,
        inStock: searchFilters.inStock,
        userId: userSession?.user?.id ? parseInt(userSession.user.id) : null,
      }),
    enabled: !!displayQuery && displayQuery.trim().length > 0,
  });

  const productList = data?.data || [];
  const pagination = data?.pagination;
  const totalPages = pagination?.totalPages || 1;
  const totalProducts = pagination?.totalProducts || 0;
  const currentItemCount = productList.length;

  const onPageChange = (page: number) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    current.set("page", page.toString());
    const search = current.toString();
    const query = search ? `?${search}` : "";
    router.push(`${pathname}${query}`);
  };

  return (
    <div className={className}>
      {displayQuery && (
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-foreground">
            Search results for &ldquo;{displayQuery}&rdquo;
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Found {totalProducts} products
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-6 lg:gap-8">
        <div className="hidden lg:block col-span-1">
          <div className="sticky top-28">
            <FilterSidebar
              filters={searchFilters}
              onFilterChange={handleUpdateFilters}
              onClearFilters={handleClearFilters}
            />
          </div>
        </div>
        <main className="lg:col-span-5">
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-muted-foreground">
              Showing{" "}
              <span className="font-semibold text-foreground">
                {currentItemCount}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {totalProducts}
              </span>{" "}
              products
            </p>
            <div className="flex items-center gap-4">
              <Select
                value={searchFilters.sortBy}
                onValueChange={(value) =>
                  handleUpdateFilters({ sortBy: value })
                }
              >
                <SelectTrigger className="w-44 hidden sm:flex">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <Filter className="mr-2 h-4 w-4" />
                    Filters
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="left"
                  className="w-80 p-0"
                  showCloseButton={false}
                >
                  <SheetHeader className="p-4 border-b">
                    <SheetTitle>Filter Products</SheetTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute top-3 right-3"
                      onClick={() => setIsSheetOpen(false)}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                  </SheetHeader>
                  <div className="p-4 h-[calc(100vh-65px)] overflow-y-auto">
                    <FilterSidebar
                      filters={searchFilters}
                      onFilterChange={handleUpdateFilters}
                      onClearFilters={() => {
                        handleClearFilters();
                        setIsSheetOpen(false);
                      }}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
          <ProductGrid
            isLoading={isLoading}
            isError={isError}
            error={error}
            products={productList}
            refetch={refetch}
            skeletonClassName="xl:grid-cols-4"
          />
          {totalProducts > 0 && (
            <ProductPagination
              className="mt-12"
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={onPageChange}
              limit={searchFilters.limit}
              onLimitChange={(limit) => handleUpdateFilters({ limit })}
            />
          )}
        </main>
      </div>
    </div>
  );
}
