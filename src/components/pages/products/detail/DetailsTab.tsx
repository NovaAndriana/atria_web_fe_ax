import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { atriaApiClient } from "@/lib/api/atria-api-client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import MarkdownRenderer from "@/components/common/MarkdownRenderer";
import { FileText, Star, UserCircle, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const StarRating = ({
  rating,
  className,
}: {
  rating: number;
  className?: string;
}) => {
  const totalStars = 5;
  const filledStars = Math.round(rating);

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {[...Array(totalStars)].map((_, index) => (
        <Star
          key={index}
          className={cn(
            "w-5 h-5",
            index < filledStars
              ? "text-yellow-400 fill-yellow-400"
              : "text-gray-300 fill-gray-300"
          )}
        />
      ))}
    </div>
  );
};

type ProductReview = {
  uuid: string;
  reviewTitle: string;
  reviewDescription: string;
  reviewStar: number;
  userName: string;
  userProfile: string;
  reviewsCreatedDate: string | null;
  reviewsUrl: string[];
  productVariant: {
    category: string;
    color: string;
    size: number;
  };
  productReply: {
    adminReply: string;
    admin_name: string;
    admin_uuid: string;
  };
};

export default function DetailsTab({
  storeNo,
  sku,
  productDetail,
}: {
  storeNo: string;
  sku: string;
  productDetail: {
    info: string | null;
    description: string | null;
  };
}) {
  const tl = useTranslations();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const {
    data: productDetailReviews,
    isLoading: isLoadingProductDetailReviews,
  } = useQuery({
    queryKey: ["product-detail-reviews", storeNo, sku],
    queryFn: async () => {
      const res = (await atriaApiClient.web.public
        .get(`product/detail/${storeNo}/${sku}/reviews`)
        .json()) as { data: ProductReview[] };
      return res.data;
    },
  });

  const tabTriggerButtonClasses = cn(
    "w-auto px-4 pb-5 text-xs md:text-base font-medium",
    "bg-transparent shadow-none rounded-none",
    "text-muted-foreground hover:bg-transparent hover:text-foreground",
    "border-b-2 border-transparent",
    "data-[state=active]:text-foreground data-[state=active]:border-sunshine data-[state=active]:bg-transparent",
    "transition-colors duration-150"
  );

  if (isLoadingProductDetailReviews) {
    return (
      <div className="w-full px-4 md:px-0">
        <Skeleton className="w-full h-72" />
      </div>
    );
  }

  return (
    <>
      <div className="w-full px-4 md:px-0">
        <Tabs defaultValue="description" className="w-full">
          <TabsList className="w-full md:w-auto border-b border-border bg-transparent flex justify-start rounded-none p-0">
            <div className="flex">
              <TabsTrigger asChild value="description">
                <Button variant="blank" className={tabTriggerButtonClasses}>
                  {tl("Pages.productDetail.detailsTabs.description")}
                </Button>
              </TabsTrigger>
              <TabsTrigger asChild value="specifications">
                <Button variant="blank" className={tabTriggerButtonClasses}>
                  {tl("Pages.productDetail.detailsTabs.specifications")}
                </Button>
              </TabsTrigger>
              <TabsTrigger asChild value="reviews">
                <Button variant="blank" className={tabTriggerButtonClasses}>
                  {tl("Pages.productDetail.detailsTabs.reviews")}
                </Button>
              </TabsTrigger>
            </div>
          </TabsList>

          <TabsContent value="description" className="mt-6 text-sm w-full">
            {productDetail.description ? (
              <div className="prose prose-sm max-w-none dark:prose-invert text-black/70 min-h-64">
                <MarkdownRenderer>{productDetail.description}</MarkdownRenderer>
              </div>
            ) : (
              <div className="w-full min-h-64 flex flex-col items-center justify-center gap-4">
                <FileText className="w-10 h-10 text-muted-foreground" />
                <p className="text-black/70">
                  {tl("Pages.productDetail.detailsTabs.noDescription")}
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="specifications" className="mt-6 w-full">
            {productDetail.info ? (
              <div className="prose prose-sm max-w-none dark:prose-invert text-black/70 min-h-64">
                <MarkdownRenderer>{productDetail.info}</MarkdownRenderer>
              </div>
            ) : (
              <div className="w-full min-h-64 flex flex-col items-center justify-center gap-4">
                <p className="text-black/70">
                  {tl("Pages.productDetail.detailsTabs.noProductInfo")}
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="reviews" className="mt-6 w-full">
            {productDetailReviews && productDetailReviews.length > 0 ? (
              <div className="space-y-8">
                {productDetailReviews.map((review: ProductReview) => (
                  <div
                    key={review.uuid}
                    className="border-b border-border pb-6 last:border-b-0"
                  >
                    <div className="flex items-start gap-4">
                      {review.userProfile ? (
                        <Image
                          src={review.userProfile}
                          alt={review.userName || "User"}
                          width={40}
                          height={40}
                          className="rounded-full"
                        />
                      ) : (
                        <UserCircle className="size-8 text-muted-foreground" />
                      )}
                      <div className="flex-1 ml-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-base">
                            {review.userName || "Anonymous"}
                          </h4>
                          {review.reviewsCreatedDate && (
                            <p className="text-xs text-muted-foreground">
                              {new Date(
                                review.reviewsCreatedDate
                              ).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                        <StarRating
                          rating={review.reviewStar}
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div className="mt-4 pl-14">
                      <h5 className="font-semibold text-lg">
                        {review.reviewTitle}
                      </h5>
                      <p className="mt-2 text-sm text-black/80">
                        {review.reviewDescription}
                      </p>
                      {review.reviewsUrl && review.reviewsUrl.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {review.reviewsUrl.map((url) => (
                            <div
                              key={url}
                              onClick={() => setSelectedImage(url)}
                              className="rounded-sm overflow-hidden cursor-pointer"
                            >
                              <Image
                                src={url}
                                alt={`Review image`}
                                width={80}
                                height={80}
                                className="object-cover hover:scale-110 transition-transform duration-200"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="w-full min-h-64 flex flex-col items-center justify-center gap-4">
                <p className="text-black/70">
                  {tl("Pages.productDetail.detailsTabs.noReviews")}
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog
        open={!!selectedImage}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setSelectedImage(null);
          }
        }}
      >
        <DialogTitle className="sr-only"></DialogTitle>
        <DialogContent
          showCloseButton={false}
          className="bg-transparent border-0 shadow-none p-0 w-auto max-w-none flex justify-center items-center"
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSelectedImage(null)}
            className="absolute top-2 right-2 z-10 h-10 w-10 bg-black/50 text-white rounded-full hover:bg-black/75 hover:text-white"
          >
            <X className="h-6 w-6" />
          </Button>

          {selectedImage && (
            <Image
              src={selectedImage}
              alt="Review image closeup"
              width={1600}
              height={900}
              className="object-contain rounded-sm w-auto h-auto max-w-[90vw] max-h-[80vh]"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
