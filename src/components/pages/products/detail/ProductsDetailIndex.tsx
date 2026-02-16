"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  Heart,
  Share2,
  Plus,
  Minus,
  ShoppingCart,
  Barcode,
  Tags,
  Store,
  XCircle,
  Check,
  Copy,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import ImageGallery from "./ImageGallery";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { formatRupiah } from "@/utils/currency";
import { useQuery } from "@tanstack/react-query";
import { HTTPError } from "ky";
import { generateCategoryLink, generateCloudfrontUrl } from "@/utils/url";
import MarkdownRenderer from "@/components/common/MarkdownRenderer";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { useCart } from "@/lib/api/cart/cart-hooks";
import {
  useAddToWishlist,
  useRemoveFromWishlist,
} from "@/lib/api/user/wishlist/wishlist-hooks";
import ProductDetailSkeleton from "./ProductDetailSkeleton";
import ProductRating from "./ProductRating";
import ProductInfoCard from "./ProductInfoCard";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import LazyInViewComponent from "@/components/common/LazyInViewComponent";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FaFacebook, FaTelegram, FaWhatsapp } from "react-icons/fa6";
import { getProductDetail } from "@/lib/api/product/product-api";
import { TAddItemPayload } from "@/lib/api/cart/cart-schema";
import { decimalToPercent } from "@/utils/number";
import { cn } from "@/lib/utils";
import FlashSaleCountdown from "../../home/sections/FlashSaleSection/FlashSaleCountdown";
import ProductGridSkeleton from "../ProductGridSkeleton";
import {
  useResellerUUID,
  useShareCatalog,
} from "@/lib/api/reseller/reseller-hooks";
import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import FloatingShareWA from "@/components/features/FloatingShareWA";
import { useStoreStore } from "@/stores/store";
import { slugify } from "@/utils/string";
import dayjs from "dayjs";

import {
  buildResellerShareUrl,
  shareResellerProductInstant,
} from "@/utils/reseller-share";

const fullPaymentOptions = [
  {
    name: "Visa",
    image: generateCloudfrontUrl("/web-assets/images/payments/visa.png"),
  },
  {
    name: "Mastercard",
    image: generateCloudfrontUrl("/web-assets/images/payments/mastercard.png"),
  },
  {
    name: "JCB",
    image: generateCloudfrontUrl("/web-assets/images/payments/jcb.png"),
  },
  // {
  //   name: "American Express",
  //   image: generateCloudfrontUrl("/web-assets/images/payments/amex.png"),
  // },
];

const withoutCreditCardInstallmentOptions: any[] = [
  {
    code: "indodana",
    name: "Indodana Paylater",
    image: generateCloudfrontUrl("/web-assets/images/payments/indodana.png"),
  },
  // {
  //   code: "homecredit",
  //   name: "Home Credit Indonesia",
  //   image: generateCloudfrontUrl("/web-assets/images/payments/hci.png"),
  // },
  {
    code: "kredivo",
    name: "Kredivo",
    image: generateCloudfrontUrl("/web-assets/images/payments/kredivo.png"),
  },
];

const DetailsTabLazy = dynamic(() => import("./DetailsTab"), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-72" />,
});

const RelatedProductsLazy = dynamic(() => import("./RelatedProducts"), {
  ssr: false,
  loading: () => <ProductGridSkeleton />,
});

interface InstallmentOptionProps {
  type: "full" | "regular" | "zero";
  plan?: any;
  isSelected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}

const InstallmentOption: React.FC<InstallmentOptionProps> = ({
  isSelected,
  onSelect,
  children,
}) => {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "relative pl-3 pr-1 py-2 rounded bg-gray-50 flex items-center gap-2 transition-all duration-200 hover:bg-gray-100",
        isSelected && "bg-gray-100 hover:bg-gray-200"
      )}
    >
      {children}
      {isSelected && (
        <div className="absolute -top-2.5 -right-2.5 w-5 h-5 bg-sunshine rounded-full flex items-center justify-center">
          <Check className="w-3 h-3 text-black" />
        </div>
      )}
    </button>
  );
};

interface ShareDialogProps {
  url: string;
  title: string;
}

const ShareDialog: React.FC<ShareDialogProps> = ({ url, title }) => {
  const t = useTranslations();

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t("Pages.productDetail.share.copied"));
    } catch {
      toast.error(t("Pages.productDetail.share.copyFailed"));
    }
  };

  const handleShare = (platform: string) => {
    const encodedUrl = encodeURIComponent(url);
    const encodedTitle = encodeURIComponent(title);
    let shareUrl = "";

    switch (platform) {
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
        break;
      case "telegram":
        shareUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`;
        break;
      case "whatsapp":
        shareUrl = `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`;
        break;
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md p-4 md:p-6">
      <DialogHeader>
        <DialogTitle>{t("Pages.productDetail.share.title")}</DialogTitle>
        <DialogDescription asChild>
          <p className="text-sm md:text-base text-center md:text-start text-pretty max-w-[250px] md:max-w-none mx-auto md:mx-0">
            {t("Pages.productDetail.share.description")}
          </p>
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4 py-2">
        <div className="flex items-center space-x-2">
          <div className="grid flex-1 gap-2">
            <Label htmlFor="link" className="sr-only">
              Link
            </Label>
            <Input
              id="link"
              className="text-sm md:text-base bg-gray-100"
              defaultValue={url}
              readOnly
            />
          </div>
          <Button
            type="button"
            size="sm"
            className="px-3"
            onClick={handleCopyLink}
          >
            <span className="sr-only">
              {t("Pages.productDetail.share.copy")}
            </span>           
            <Copy className="h-4 w-4" />
          </Button>
        </div>
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              {t("Pages.productDetail.share.orVia")}
            </span>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4">
          <Button
            size="icon"
            className="bg-blue-600 text-white hover:bg-blue-700 text-xs md:text-sm flex items-center justify-center"
            onClick={() => handleShare("facebook")}
          >
            <FaFacebook className="h-5 w-5" />
          </Button>
          <Button
            size="icon"
            className="bg-sky-500 text-white hover:bg-sky-600 text-xs md:text-sm flex items-center justify-center"
            onClick={() => handleShare("telegram")}
          >
            <FaTelegram className="h-5 w-5" />
          </Button>
          <Button
            size="icon"
            className="bg-green-500 text-white hover:bg-green-600 text-xs md:text-sm flex items-center justify-center"
            onClick={() => handleShare("whatsapp")}
          >
            <FaWhatsapp className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </DialogContent>
  );
};

export default function ProductsDetailIndex({
  storeNo,
  sku,
}: {
  storeNo: string;
  sku: string;
}) {
  const [quantity, setQuantity] = useState("1");
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [selectedInstallment, setSelectedInstallment] = useState<{
    type: string;
    code: string;
    id?: string;
  } | null>(null);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);

  const tl = useTranslations();
  const { data: userSession, status } = useSession();
  const router = useRouter();
  const { selectedStore } = useStoreStore();

  const {
    addItem,
    isAddingItem,
    isCartEnabled,
    isFetching: isCartFetching,
  } = useCart();
  const { addItemToWishlist, isAddingToWishlist } = useAddToWishlist();
  const { removeItemFromWishlist, isRemovingFromWishlist } =
    useRemoveFromWishlist();

  const { data: productDetail, isLoading: isProductDetailLoading } = useQuery({
    queryKey: ["product-detail", storeNo, sku, userSession?.user?.id],
    queryFn: () =>
      getProductDetail({ storeNo, sku, userId: userSession?.user?.id }),
  });

  const { data: membershipInfo } = useMembershipInfo();

  const resellerUuid = useResellerUUID(membershipInfo?.mmi_user_uuid);
  const shareCatalogMutation = useShareCatalog(); // tetap dipakai background logging

  const hasDiscount =
    productDetail?.mp_product_discount_percentage != null &&
    productDetail?.mp_product_discount_percentage > 0 &&
    productDetail?.mp_product_discount_price != null;

  useEffect(() => {
    if (
      selectedStore.no &&
      productDetail?.mp_product_name &&
      selectedStore.no.toString() !== storeNo
    ) {
      router.push(
        `/products/p/${selectedStore.no}/${sku}/${slugify(
          productDetail?.mp_product_name
        )}`
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStore.no, productDetail?.mp_product_name, sku, storeNo]);

  // === SHARE (WA pill) ===
  const handleShareClick = () => {
    if (!productDetail) return;

    // Reseller → WA instan dengan local-first URL
    if (resellerUuid) {
      shareResellerProductInstant({
        productName: productDetail.mp_product_name,
        originalPrice: productDetail.mp_product_price,
        discountPrice: productDetail.mp_product_discount_price ?? undefined,
        storeNo,
        sku,
        resellerUuid,
      });

      // Logging ke BE di background (tidak memblokir UX)
      setTimeout(() => {
        shareCatalogMutation.mutate(
          { resellerUuid, sku: productDetail.mp_product_sku, storeId: String(storeNo) },
          { onError: () => {} }
        );
      }, 300);

      return;
    }

    // Non-reseller → buka dialog share dengan URL saat ini (tetap ikut slug)
    const current =
      typeof window !== "undefined"
        ? window.location.href
        : buildResellerShareUrl({ storeNo, sku });
    setShareUrl(current);
    setIsShareOpen(true);
  };

  if (isProductDetailLoading || status === "loading") {
    return <ProductDetailSkeleton />;
  }

  if (!productDetail) {
    return (
      <div className="w-full min-h-[calc(100vh-180px)] flex flex-col items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="mb-4">
            <XCircle className="w-16 h-16 mx-auto text-gray-400" />
          </div>
          <p className="text-gray-600 mb-4 text-pretty">
            {tl("Pages.productDetail.messages.productNotFound")}
          </p>
          <Button
            onClick={() => router.push("/")}
            className="inline-flex items-center px-4 py-2 bg-black text-white rounded-sm hover:bg-gray-800 transition-colors"
          >
            {tl("Common.goBack")}
          </Button>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (change: number) => {
    const currentQuantity = parseInt(quantity, 10) || 0;
    const newQuantity = Math.max(
      1,
      Math.min(productDetail.mp_quantity, currentQuantity + change)
    );
    setQuantity(newQuantity.toString());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === "") {
      setQuantity("");
      return;
    }
    if (/^\d+$/.test(value)) {
      const numericValue = parseInt(value, 10);
      if (numericValue > productDetail.mp_quantity) {
        setQuantity(productDetail.mp_quantity.toString());
      } else {
        setQuantity(value);
      }
    }
  };

  const handleInputBlur = () => {
    let numQuantity = parseInt(quantity, 10);
    if (isNaN(numQuantity) || numQuantity <= 0) {
      numQuantity = 1;
    } else if (numQuantity > productDetail.mp_quantity) {
      numQuantity = productDetail.mp_quantity;
    }
    setQuantity(numQuantity.toString());
  };

  const handleWishlistClick = () => {
    if (productDetail.mp_is_wishlist) {
      removeItemFromWishlist({
        wishlistId: productDetail.mp_wishlist_id,
      });
    } else {
      addItemToWishlist({
        sku: parseInt(productDetail.mp_product_sku),
        storeNo: parseInt(storeNo),
      });
    }
  };

  const handleAddToCart = () => {
    if (!isCartEnabled) {
      toast.error(tl("Pages.productDetail.messages.sessionInvalid"));
      return;
    }

    const params = new URLSearchParams(
      typeof window !== "undefined" ? window.location.search : ""
    );
    const resellerUuidFromUrl = params.get("reseller_uuid") || undefined;

    const itemPayload = {
      sku: parseInt(productDetail.mp_product_sku, 10),
      name: productDetail.mp_product_name,
      imageUrl: productDetail.mp_product_image_urls[0] || "",
      price: productDetail.mp_product_price,
      priceDiscounted: productDetail.mp_product_discount_price,
      discountPercentage: productDetail.mp_product_discount_percentage,
      quantity: parseInt(quantity, 10) || 1,
      storeNo: parseInt(storeNo, 10),
      category: productDetail.mp_product_category,
      division: productDetail.mp_product_division,
      group: productDetail.mp_product_group,
      ...(selectedInstallment && { installment: selectedInstallment }),
      ...(resellerUuidFromUrl && { resellerUuid: resellerUuidFromUrl }),
    } satisfies TAddItemPayload;

    addItem(itemPayload, {
      onSuccess: () => {
        toast.success(
          tl("Pages.productDetail.messages.addedToCart", {
            productName: productDetail.mp_product_name,
          })
        );
        setSelectedInstallment(null);
      },
      onError: async (error) => {
        if (error instanceof HTTPError) {
          try {
            const errorData = await error.response.json();

            if (
              errorData?.error?.code ===
              "CART_ITEM_ALREADY_IN_CART_FROM_OTHER_STORE"
            ) {
              const storeName = errorData?.data?.store_name;
              toast.error(
                `Tidak bisa menambahkan item dari toko lain. Keranjang Anda sudah berisi item dari toko ${storeName}. Silakan hapus keranjang Anda atau pilih item dari toko yang sama.`
              );
            } else {
              const message = errorData.message || "Terjadi kesalahan.";
              toast.error(
                message.includes("overflow")
                  ? tl("Pages.productDetail.messages.quantityExceeded")
                  : message
              );
            }
          } catch {
            toast.error(
              tl("Pages.productDetail.messages.invalidServerResponse")
            );
          }
        } else {
          toast.error(tl("Pages.productDetail.messages.addToCartFailed"));
        }
      },
    });
  };

  const isUserSessionValid = userSession && status === "authenticated";
  const isWishlistLoading = isAddingToWishlist || isRemovingFromWishlist;
  const numericQuantity = parseInt(quantity, 10);

  const productImage =
    productDetail.mp_product_image_urls?.[0] || "/placeholder.png";

  // === Dialog Share (button di kanan) ===
// === Dialog Share (button di kanan & tombol hijau) ===
const handleOpenShareDialog = () => {
  if (!productDetail) return;

  // 1) siapkan URL yang ditampilkan di dialog
  let urlToShare =
    typeof window !== "undefined"
      ? window.location.href
      : buildResellerShareUrl({ storeNo, sku });

  if (resellerUuid) {
    urlToShare = buildResellerShareUrl({
      storeNo,
      sku,
      resellerUuid,
    });

    // 2) FIRE-AND-FORGET: create/record katalog di BE
    //    (endpoint yang dipakai hook-mu akan memunculkan "create" di Network)
    shareCatalogMutation.mutate(
      {
        resellerUuid,
        sku: productDetail.mp_product_sku,
        storeId: String(storeNo),
      },
      {
        // opsional biar gak ganggu UX
        onError: () => {},
      }
    );
  }

  // 3) buka dialog share dengan URL di atas
  setShareUrl(urlToShare);
  setIsShareOpen(true);
};


  return (
    <div className="w-full flex flex-col items-center px-0 md:px-5 lg:px-10 pb-20">
      <div className="w-full max-w-6xl hidden md:flex px-0">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">
                {tl("Pages.productDetail.breadcrumb.home")}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                href={generateCategoryLink({
                  name: productDetail.mp_product_division,
                })}
              >
                {productDetail.mp_product_division}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                href={generateCategoryLink({
                  name: productDetail.mp_product_division,
                  subCategoryName: productDetail.mp_product_category,
                })}
              >
                {productDetail.mp_product_category}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink
                href={generateCategoryLink({
                  name: productDetail.mp_product_division,
                  subCategoryName: productDetail.mp_product_category,
                  subTwoCategoryName: productDetail.mp_product_group,
                })}
              >
                {productDetail.mp_product_group}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{productDetail.mp_product_name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="max-w-6xl md:mt-6 w-full">
        <div className="w-full flex flex-col items-center">
          <div className="w-full flex flex-col lg:flex-row lg:justify-center gap-4 md:gap-10">
            <div className="lg:w-2/5">
              <ImageGallery
                images={productDetail.mp_product_image_urls}
                productName={productDetail.mp_product_name}
                discountPercentage={
                  productDetail.mp_product_discount_percentage
                }
              />
            </div>

            <div className="space-y-5 lg:w-3/5 px-4 md:px-0">
              {!isCartFetching && productDetail.mp_is_flash_sale && (
                <div className="bg-sunshine-700 px-4 py-2 font-semibold text-xs justify-between text-white shadow-md rounded-sm flex items-center gap-2">
                  <p>⚡ Flash Sale</p>
                  {productDetail.mp_flash_sale_end_date && (
                    <div className="flex items-center gap-2">
                      <p>Berakhir dalam: </p>
                      <FlashSaleCountdown
                        type="detail"
                        targetDate={new Date(
                          productDetail.mp_flash_sale_end_date
                        ).toISOString()}
                      />
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  {productDetail.mp_is_available ? (
                    <Badge
                      variant="secondary"
                      className="text-xs bg-green-100 text-green-700 hover:bg-green-200 rounded-sm border-transparent"
                    >
                      {tl("Pages.productDetail.status.inStock")}
                    </Badge>
                  ) : (
                    <Badge
                      variant="destructive"
                      className="text-xs rounded-sm border-transparent"
                    >
                      {tl("Pages.productDetail.status.outOfStock")}
                    </Badge>
                  )}

                  {productDetail.mp_is_product_cashback && (
                    <Badge
                      variant="secondary"
                      className="text-xs bg-green-100 text-green-700 hover:bg-green-200 rounded-sm border-transparent"
                    >
                      Cashback{" "}
                      {decimalToPercent(
                        productDetail.mp_point_calculation ?? 0
                      )}
                    </Badge>
                  )}

                  {productDetail.mp_is_eligible_for_promo && (
                    <Badge
                      variant="secondary"
                      className="text-xs bg-green-100 text-green-700 hover:bg-green-200 rounded-sm border-transparent"
                    >
                      Sedang promo di {productDetail.mp_promo_name ?? ""}
                    </Badge>
                  )}

                  {productDetail.mp_is_preorder && (
                    <Badge
                      variant="secondary"
                      className="text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-sm border-transparent"
                    >
                      Produk Preorder
                    </Badge>
                  )}

                  {productDetail.mp_is_preorder && (
                    <Badge
                      variant="secondary"
                      className="text-xs bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-sm border-transparent"
                    >
                      Masa Preorder{" "}
                      {dayjs(productDetail.mp_preorder_start_date).format(
                        "DD MMMM YYYY"
                      )}{" "}
                      -{" "}
                      {dayjs(productDetail.mp_preorder_end_date).format(
                        "DD MMMM YYYY"
                      )}{" "}
                    </Badge>
                  )}
                </div>

                <h1 className="text-xl md:text-3xl font-semibold text-foreground mb-2.5">
                  <MarkdownRenderer>
                    {productDetail.mp_product_name}
                  </MarkdownRenderer>
                </h1>
                <ProductRating
                  rating={productDetail.mp_avg_star_rating}
                  totalReviews={productDetail.mp_total_review_amount}
                />
              </div>
              <div className="space-y-1.5">
                <p className="text-gray-500 text-sm">
                  {productDetail.mp_is_preorder
                    ? "Harga Pre-order"
                    : productDetail.mp_is_eligible_for_promo
                    ? "Harga Promo"
                    : productDetail.mp_product_discount_percentage > 0
                    ? "Harga Diskon"
                    : "Harga Normal"}
                </p>
                <div className="flex items-baseline gap-2 mb-4">
                  <span
                    className={cn(
                      "text-lg md:text-3xl font-semibold",
                      productDetail.mp_is_eligible_for_promo ||
                        productDetail.mp_product_discount_percentage > 0
                        ? "text-red-600"
                        : ""
                    )}
                  >
                    {formatRupiah(
                      hasDiscount
                        ? productDetail.mp_product_discount_price
                        : productDetail.mp_product_price
                    )}
                  </span>
                  {hasDiscount && (
                    <span className="text-sm md:text-base text-muted-foreground line-through">
                      {formatRupiah(productDetail.mp_product_price)}
                    </span>
                  )}
                </div>
                {productDetail.mp_product_discount_percentage > 0 && (
                  <Badge className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 text-xs py-0.5 px-1.5 rounded-sm border-transparent">
                    {tl("Pages.productDetail.pricing.save", {
                      percentage: productDetail.mp_product_discount_percentage,
                    })}
                  </Badge>
                )}
              </div>

              <div className="mt-1">
                <div className="text-black/70 prose-sm">
                  <div className="relative">
                    <div
                      className={`transition-all duration-300 ease-in-out ${
                        isDescriptionExpanded
                          ? "max-h-none"
                          : "max-h-32 overflow-hidden"
                      }`}
                    >
                      <MarkdownRenderer>
                        {productDetail.mp_product_description}
                      </MarkdownRenderer>
                    </div>

                    {!isDescriptionExpanded &&
                      productDetail.mp_product_description && (
                        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent pointer-events-none" />
                      )}
                  </div>

                  {productDetail.mp_product_description && (
                    <button
                      onClick={() =>
                        setIsDescriptionExpanded(!isDescriptionExpanded)
                      }
                      className="mt-2 text-sm font-medium text-black hover:text-gray-700 transition-colors relative z-10"
                    >
                      {isDescriptionExpanded
                        ? tl("Pages.productDetail.description.readLess")
                        : tl("Pages.productDetail.description.readMore")}
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-4">
                  <div className="flex items-center border border-border rounded-sm">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={numericQuantity <= 1}
                      className="h-9 w-9 rounded-r-none hover:bg-muted/50"
                      aria-label={tl("Pages.productDetail.quantity.decrease")}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      type="text"
                      className="w-12 h-9 text-center p-0 border-y-0 border-x text-sm"
                      value={quantity}
                      onChange={handleInputChange}
                      onBlur={handleInputBlur}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQuantityChange(1)}
                      disabled={numericQuantity >= productDetail.mp_quantity}
                      className="h-9 w-9 rounded-l-none hover:bg-muted/50"
                      aria-label={tl("Pages.productDetail.quantity.increase")}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <span className="text-xs text-muted-foreground">
                    {productDetail.mp_quantity > 0
                      ? tl("Pages.productDetail.quantity.available", {
                          quantity: productDetail.mp_quantity,
                        })
                      : tl("Pages.productDetail.quantity.notAvailable")}
                  </span>
                </div>

                {/* CTA + SHARE */}
                <div className="flex flex-col md:flex-row gap-3">
                  {/* Kiri: tombol hitam + WA pill persis di bawahnya */}
                  <div className="flex-1">
                    <Button
                      className="w-full bg-gray-950 hover:bg-gray-900 text-white font-semibold rounded-full h-11"
                      disabled={
                        !productDetail.mp_is_available ||
                        productDetail.mp_quantity <= 0 ||
                        isAddingItem ||
                        !quantity ||
                        numericQuantity <= 0
                      }
                      onClick={handleAddToCart}
                    >
                      {isAddingItem ? (
                        <>
                          <Spinner className="w-4 h-4 mr-2" />
                          {tl("Pages.productDetail.actions.adding")}
                        </>
                      ) : productDetail.mp_quantity <= 0 ? (
                        <>
                          <XCircle className="w-4 h-4 mr-2" />
                          {tl("Pages.productDetail.actions.outOfStock")}
                        </>
                      ) : !productDetail.mp_is_available ? (
                        <>
                          <XCircle className="w-4 h-4 mr-2" />
                          {tl("Pages.productDetail.actions.notAvailable")}
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          {tl("Pages.productDetail.actions.addToCart")}
                        </>
                      )}
                    </Button>

                    {/* === TOMBOL MENGAMBANG: hanya tampil untuk reseller === */}
                    {resellerUuid && (
                      <FloatingShareWA
                        productName={productDetail.mp_product_name}
                        originalPrice={productDetail.mp_product_price}
                        discountPrice={
                          productDetail.mp_product_discount_price ?? undefined
                        }
                        imageUrl={productImage}
                        onShare={handleOpenShareDialog}
                        variant="inline"
                        fullWidth
                        className="mt-2"
                      />
                    )}
                  </div>

                  {/* Kanan: Wishlist + tombol dialog Share (opsional) */}
                  <div className="flex-1 flex gap-3">
                    <Button
                      variant="ghost"
                      size="lg"
                      className="px-4 h-11 rounded-sm border-border flex-1"
                      disabled={isWishlistLoading}
                      onClick={
                        isUserSessionValid
                          ? handleWishlistClick
                          : () => {
                              router.push("/login");
                            }
                      }
                    >
                      {isWishlistLoading ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600 mr-2" />
                          {productDetail.mp_is_wishlist
                            ? tl(
                                "Pages.productDetail.actions.removingFromWishlist"
                              )
                            : tl(
                                "Pages.productDetail.actions.addingToWishlist"
                              )}
                        </>
                      ) : (
                        <>
                          <Heart
                            className={`w-4 h-4 mr-2 transition-colors ${
                              productDetail.mp_is_wishlist
                                ? "fill-red-500 text-red-500"
                                : "text-muted-foreground"
                            }`}
                          />
                          {productDetail.mp_is_wishlist
                            ? tl(
                                "Pages.productDetail.actions.removeFromWishlist"
                              )
                            : tl("Pages.productDetail.actions.addToWishlist")}
                        </>
                      )}
                    </Button>
                    <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
                      <Button
                        variant="ghost"
                        size="lg"
                        className="px-4 h-11 rounded-sm border-border flex-1"
                        onClick={handleOpenShareDialog}
                      >
                        <Share2 className="w-4 h-4 mr-2 text-muted-foreground" />
                        {tl("Pages.productDetail.actions.shareProduct")}
                      </Button>
                      <ShareDialog
                        url={
                          shareUrl ||
                          (typeof window !== "undefined"
                            ? window.location.href
                            : buildResellerShareUrl({ storeNo, sku }))
                        }
                        title={productDetail.mp_product_name}
                      />
                    </Dialog>
                  </div>
                </div>
              </div>
              <div className="grid gap-3 pt-2">
                <div className="w-full grid">
                  <ProductInfoCard
                    icon={Barcode}
                    title={tl("Pages.productDetail.info.sku")}
                    subtitle={productDetail.mp_product_sku}
                    iconColorClass="text-gray-800"
                  />
                  <ProductInfoCard
                    icon={Store}
                    title={tl("Pages.productDetail.info.store")}
                    subtitle={productDetail.mp_product_store_name}
                    iconColorClass="text-gray-800"
                  />
                </div>
                <ProductInfoCard
                  icon={Tags}
                  title={tl("Pages.productDetail.info.categories")}
                  subtitle={[
                    productDetail.mp_product_division,
                    productDetail.mp_product_category,
                    productDetail.mp_product_group,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  iconColorClass="text-gray-800"
                />
              </div>

              <div className="w-full">
                <Accordion
                  type="multiple"
                  className="w-full"
                  defaultValue={["item-1", "item-2", "item-3", "item-4"]}
                >
                  {productDetail.mp_is_eligible_for_installment && (
                    <AccordionItem value="item-1">
                      <AccordionTrigger className="text-sm font-medium text-black/60 group">
                        <p>
                          {tl(
                            "Pages.productDetail.installments.regularTitlePrefix"
                          )}{" "}
                          <span className="font-semibold text-black">
                            {tl("Pages.productDetail.installments.regularType")}
                          </span>{" "}
                          {tl(
                            "Pages.productDetail.installments.regularTitleMiddle"
                          )}{" "}
                          <span className="font-semibold text-black">
                            {productDetail.mp_bank_installments_default_max_tenure ||
                              0}
                          </span>{" "}
                          {tl(
                            "Pages.productDetail.installments.regularTitleSuffix"
                          )}{" "}
                          <span className="font-semibold text-black">
                            {formatRupiah(
                              productDetail.mp_bank_installments_default_estimated_monthly_fee ||
                                0
                            )}
                          </span>{" "}
                          {tl(
                            "Pages.productDetail.installments.regularTitleEnd"
                          )}
                        </p>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="flex flex-wrap gap-2 py-3">
                          {productDetail.mp_bank_installments_default.length ===
                          0 ? (
                            <p className="text-gray-500">
                              {tl(
                                "Pages.productDetail.installments.notAvailable"
                              )}
                            </p>
                          ) : (
                            productDetail.mp_bank_installments_default.map(
                              (installmentPlan) => (
                                <InstallmentOption
                                  key={`${installmentPlan.mbi_id}-${installmentPlan.mbi_total_tenure}`}
                                  type="regular"
                                  plan={installmentPlan}
                                  isSelected={
                                    selectedInstallment?.code ===
                                    installmentPlan.mbi_name
                                  }
                                  onSelect={() =>
                                    setSelectedInstallment(
                                      selectedInstallment?.id ===
                                        installmentPlan.mbi_id
                                        ? null
                                        : {
                                            type: "BANK",
                                            code: installmentPlan.mbi_name,
                                            id: installmentPlan.mbi_id,
                                          }
                                    )
                                  }
                                >
                                  <p className="text-lg font-semibold text-sunshine-700">
                                    {installmentPlan.mbi_total_tenure}x
                                  </p>
                                  {installmentPlan.mbi_image_url ? (
                                    <Image
                                      src={installmentPlan.mbi_image_url}
                                      alt=""
                                      height={30}
                                      width={80}
                                      className="h-8 object-contain"
                                    />
                                  ) : (
                                    tl(
                                      "Pages.productDetail.installments.noImage"
                                    )
                                  )}
                                </InstallmentOption>
                              )
                            )
                          )}
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}

                  {productDetail.mp_is_eligible_for_installment && (
                    <AccordionItem value="item-2">
                      <AccordionTrigger className="text-sm font-medium text-gray-950">
                        <p>
                          {tl(
                            "Pages.productDetail.installments.withoutCreditCardInstallment"
                          )}{" "}
                          {tl(
                            "Pages.productDetail.installments.fullPaymentTitleSuffix"
                          )}
                        </p>
                      </AccordionTrigger>
                      <AccordionContent>
                        <div className="space-y-2 py-3">
                          <ul className="list-disc flex flex-wrap gap-5">
                            {withoutCreditCardInstallmentOptions.map(
                              (option) => (
                                <InstallmentOption
                                  key={option.name}
                                  type="regular"
                                  plan={option.name}
                                  isSelected={
                                    selectedInstallment?.code === option.code
                                  }
                                  onSelect={() =>
                                    setSelectedInstallment(
                                      selectedInstallment?.code === option.name
                                        ? null
                                        : {
                                            type: "NON-BANK",
                                            code: option.code,
                                          }
                                    )
                                  }
                                >
                                  <li
                                    key={option.name}
                                    className="flex items-center"
                                  >
                                    <Image
                                      src={option.image}
                                      alt={option.name}
                                      width={100}
                                      height={100}
                                      className="w-16 h-10 mr-2 object-contain"
                                    />
                                  </li>
                                </InstallmentOption>
                              )
                            )}
                          </ul>
                          <p className="text-xs text-gray-500 mt-4">
                            {tl(
                              "Pages.productDetail.installments.fullPaymentNote"
                            )}
                          </p>
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  )}

                  <AccordionItem value="item-3">
                    <AccordionTrigger className="text-sm font-medium text-black/60">
                      <p>
                        {tl(
                          "Pages.productDetail.installments.fullPaymentTitlePrefix"
                        )}{" "}
                        <span className="font-semibold text-black">Visa</span>,{" "}
                        <span className="font-semibold text-black">
                          Mastercard
                        </span>
                        , <span className="font-semibold text-black">JCB</span>,{" "}
                        {tl(
                          "Pages.productDetail.installments.fullPaymentTitleMiddle"
                        )}{" "}
                        <span className="font-semibold text-black">
                          American Express
                        </span>{" "}
                        {tl(
                          "Pages.productDetail.installments.fullPaymentTitleSuffix"
                        )}
                      </p>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2">
                        <ul className="list-disc pl-5 flex flex-wrap gap-2">
                          {fullPaymentOptions.map((option) => (
                            <li key={option.name} className="flex items-center">
                              <Image
                                src={option.image}
                                alt={option.name}
                                width={100}
                                height={100}
                                className="w-16 h-10 mr-2 object-contain"
                              />
                            </li>
                          ))}
                        </ul>
                        <p className="text-xs text-gray-500 mt-4">
                        {tl(
                            "Pages.productDetail.installments.fullPaymentNote"
                          )}
                        </p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>

          <LazyInViewComponent className="mt-24" once>
            <DetailsTabLazy
              storeNo={storeNo}
              sku={sku}
              productDetail={{
                info: productDetail.mp_product_info,
                description: productDetail.mp_product_description,
              }}
            />
          </LazyInViewComponent>

          <LazyInViewComponent className="mt-10 md:mt-16" once>
            <RelatedProductsLazy
              storeNo={storeNo}
              sku={sku}
              category={productDetail.mp_product_category}
            />
          </LazyInViewComponent>
        </div>
      </div>
    </div>
  );
}
