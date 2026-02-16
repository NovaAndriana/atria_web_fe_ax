"use client";

import {
  AlertTriangle,
  ChevronRight,
  Search,
  SearchX,
  Store,
  Tag,
  X,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useRef, useState, FC, ReactElement, Fragment, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { getProductSearchPreview } from "@/lib/api/product/product-api";
import {
  DebouncedInput,
  DebouncedInputRef,
} from "@/components/common/DebouncedInput";
import { Separator } from "@/components/ui/separator";
import { useStoreStore } from "@/stores/store";
import Image from "next/image";
import AutoMarquee from "@/components/common/AutoMarquee";
import Link from "next/link";
import { generateCategoryLink, generateProductsDetailLink } from "@/utils/url";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";

// Custom Dialog Implementation
interface CustomDialogProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

const CustomDialog: FC<CustomDialogProps> = ({
  open,
  onClose,
  children,
  className,
}) => {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    if (open) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 flex items-center justify-center z-[999]">
          <motion.div
            className="absolute inset-0 bg-black/60"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className={cn("relative bg-white shadow-lg", className)}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ ease: "easeOut", duration: 0.15 }}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

// Data and component interfaces
interface ProductItemData {
  mp_image_url: string;
  mp_name: string;
  mp_discount_price: number | null;
  mp_price: number;
  mp_sku: string;
  mp_store_no: string;
  mp_store_name: string;
}

interface SearchCategoryGroup {
  categoryName: string;
  totalItems: number;
  items: ProductItemData[];
}

// Helper Functions
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// UI Components
interface StatusDisplayProps {
  icon: React.ElementType;
  title: string;
  description: string;
  isError?: boolean;
}

const StatusDisplay: FC<StatusDisplayProps> = ({
  icon: Icon,
  title,
  description,
  isError = false,
}) => (
  <div className="flex flex-col items-center justify-center py-10 text-center">
    <Icon
      className={cn("mb-3 size-10 text-gray-400", isError && "text-red-500")}
      strokeWidth={1.5}
    />
    <p className={cn("font-medium", isError && "text-red-600")}>{title}</p>
    <p className="mt-1 text-sm text-gray-500">{description}</p>
  </div>
);

const StoreWarningBadge: FC = () => {
  const tl = useTranslations();
  return (
    <div className="flex items-center gap-2 rounded-sm border border-yellow-200 bg-yellow-50 p-2 text-yellow-800">
      <AlertTriangle className="size-5 shrink-0" />
      <p className="text-xs font-medium">
        {tl("Navbar.productSearch.selectStoreWarning")}
      </p>
    </div>
  );
};

const ProductItem: FC<{
  product: ProductItemData;
  setSearchOpen: (s: boolean) => void;
  clearSearch: () => void;
}> = ({ product, setSearchOpen, clearSearch }) => (
  <Link
    href={generateProductsDetailLink({
      name: product.mp_name,
      sku: product.mp_sku,
      storeNo: product.mp_store_no,
    })}
    onClick={() => {
      setSearchOpen(false);
      clearSearch();
    }}
    className="flex cursor-pointer gap-2 rounded-sm p-2 transition-colors hover:bg-gray-50 border group"
  >
    <div className="size-14 rounded-sm overflow-hidden relative shrink-0">
      <Image
        src={product.mp_image_url}
        alt={product.mp_name}
        height={56}
        width={56}
        className="size-full object-contain"
      />
    </div>
    <div className="flex flex-1 flex-col justify-center overflow-hidden">
      <div
        className="truncate text-sm font-semibold leading-tight text-gray-800"
        title={product.mp_name}
      >
        <AutoMarquee enableOnGroupHover>
          <p>{product.mp_name}</p>
        </AutoMarquee>
      </div>
      <div className="mt-1 flex flex-col items-start gap-1 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <Tag className="size-3" />
          <span>{product.mp_sku}</span>
        </div>
        <div className="flex items-center gap-1">
          <Store className="size-3" />
          <div className="max-w-full truncate whitespace-nowrap">
            {product.mp_store_name}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 mt-1">
        <p className="text-sm font-semibold text-red-600">
          {formatCurrency(product.mp_discount_price ?? product.mp_price)}
        </p>
        {product.mp_discount_price && (
          <p className="text-xs text-gray-400 line-through">
            {formatCurrency(product.mp_price)}
          </p>
        )}
      </div>
    </div>
  </Link>
);

const ProductItemSkeleton: FC = () => (
  <div className="flex animate-pulse gap-2 rounded-sm border p-2">
    <div className="size-14 shrink-0 rounded-sm bg-gray-200" />
    <div className="flex flex-1 flex-col justify-center gap-2">
      <div className="h-4 w-5/6 rounded bg-gray-200" />
      <div className="h-3 w-full rounded bg-gray-200" />
      <div className="h-4 w-1/2 rounded bg-gray-200" />
    </div>
  </div>
);

// Main Content Renderer
const RenderContent = ({
  isError,
  isFetching,
  searchResults,
  selectedStore,
  debouncedQuery,
  setSearchOpen,
  clearSearch,
  onViewAllResults,
}: {
  isError: boolean;
  isFetching: boolean;
  searchResults: SearchCategoryGroup[] | undefined;
  selectedStore: { name: string; no: number };
  debouncedQuery: string;
  setSearchOpen: (s: boolean) => void;
  clearSearch: () => void;
  onViewAllResults: () => void;
}): ReactElement => {
  const tl = useTranslations();

  if (isError)
    return (
      <StatusDisplay
        icon={AlertTriangle}
        title={tl("Navbar.productSearch.searchErrorTitle")}
        description={tl("Navbar.productSearch.searchErrorDescription")}
        isError
      />
    );

  if (isFetching) {
    return (
      <div className="space-y-4">
        {!selectedStore.no && <StoreWarningBadge />}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[...Array(4)].map((_, i) => (
            <ProductItemSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (
    !isFetching &&
    debouncedQuery &&
    (!searchResults || searchResults.length === 0)
  )
    return (
      <StatusDisplay
        icon={SearchX}
        title={tl("Navbar.productSearch.noProductsFoundTitle")}
        description={tl("Navbar.productSearch.noProductsFoundDescription", {
          query: debouncedQuery,
        })}
      />
    );

  if (!debouncedQuery)
    return (
      <StatusDisplay
        icon={Search}
        title={tl("Navbar.productSearch.startSearchTitle")}
        description={tl("Navbar.productSearch.startSearchDescription")}
      />
    );

  return (
    <div className="space-y-4">
      {!selectedStore.no && debouncedQuery && <StoreWarningBadge />}
      {searchResults?.map((group, index) => (
        <Fragment key={group.categoryName}>
          {index > 0 && <Separator />}
          <div className="space-y-2 flex flex-col">
            <h3 className="px-1 text-sm font-semibold text-gray-800">
              {group.categoryName}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {group.items.map((product) => (
                <ProductItem
                  key={product.mp_sku}
                  product={product}
                  setSearchOpen={setSearchOpen}
                  clearSearch={clearSearch}
                />
              ))}
            </div>
            {group.totalItems > 4 && (
              <Link
                href={generateCategoryLink({ name: group.categoryName })}
                onClick={() => {
                  setSearchOpen(false);
                  clearSearch();
                }}
                className="mx-auto"
              >
                <Button
                  variant="blank"
                  className="hover:underline justify-center text-sm text-gray-800 hover:text-gray-700"
                >
                  {tl("Navbar.productSearch.viewAllInCategory", {
                    totalItems: group.totalItems,
                  })}
                  <ChevronRight className="ml-1 size-4" />
                </Button>
              </Link>
            )}
          </div>
        </Fragment>
      ))}
      {isFetching && searchResults && searchResults.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-3 mt-3 border-t">
          <ProductItemSkeleton />
          <ProductItemSkeleton />
        </div>
      )}
      {searchResults && searchResults.length > 0 && (
        <div className="pt-3 mt-3 border-t">
          <Button
            variant="outline"
            className="w-full justify-center text-sm"
            onClick={onViewAllResults}
          >
            View All Results
            <ChevronRight className="ml-1 size-4" />
          </Button>
        </div>
      )}
    </div>
  );
};

// Main Component
export default function MobileProductSearch() {
  const tl = useTranslations();
  const router = useRouter();

  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const searchInputRef = useRef<DebouncedInputRef>(null);

  const { selectedStore } = useStoreStore();

  const {
    data: searchResults,
    isFetching,
    isError,
  } = useQuery<SearchCategoryGroup[]>({
    queryKey: ["product-search", debouncedQuery, selectedStore.no],
    queryFn: () =>
      getProductSearchPreview({
        value: debouncedQuery,
        storeNo: selectedStore.no ? selectedStore.no.toString() : "221003",
      }),
    enabled: debouncedQuery.trim().length > 1,
  });

  const clearSearch = () => {
    searchInputRef.current?.clear();
    setDebouncedQuery("");
  };

  const handleSearchSubmit = (query: string) => {
    if (query.trim().length > 0) {
      const searchUrl = `/products/search?q=${encodeURIComponent(
        query.trim()
      )}`;
      router.push(searchUrl);
      setSearchOpen(false);
      clearSearch();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const currentValue = (e.target as HTMLInputElement).value;
      handleSearchSubmit(currentValue);
    }
  };

  useEffect(() => {
    document.body.style.overflow = searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [searchOpen]);

  return (
    <>
      <Button variant="blank" size="icon" onClick={() => setSearchOpen(true)}>
        <Search className="size-4.5" />
      </Button>

      <CustomDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        className="p-0 gap-0 w-screen h-dvh max-w-none rounded-none flex flex-col"
      >
        <div className="p-3 border-b">
          <div className="w-full relative flex items-center">
            <div className="relative w-full">
              <DebouncedInput
                ref={searchInputRef}
                placeholder={tl(
                  "Navbar.productSearch.searchProductsPlaceholder"
                )}
                onDebouncedChange={setDebouncedQuery}
                onKeyDown={handleKeyDown}
                autoFocus
                className="h-10 pl-10 pr-10 bg-white border-gray-300 focus-visible:ring-1 focus-visible:ring-accent"
              />
              <Search className="absolute size-4.5 opacity-50 left-3 top-1/2 -translate-y-1/2" />
              {debouncedQuery && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearSearch}
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover:bg-gray-100 z-10"
                >
                  <X className="size-4" />
                </Button>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSearchOpen(false)}
              className="ml-2"
            >
              {tl("Common.cancel")}
            </Button>
          </div>
        </div>
        <div className="overflow-y-auto flex-1">
          <div className="p-2 sm:p-3">
            <RenderContent
              debouncedQuery={debouncedQuery}
              isError={isError}
              isFetching={isFetching}
              searchResults={searchResults}
              selectedStore={selectedStore}
              setSearchOpen={setSearchOpen}
              clearSearch={clearSearch}
              onViewAllResults={() => handleSearchSubmit(debouncedQuery)}
            />
          </div>
        </div>
      </CustomDialog>
    </>
  );
}
