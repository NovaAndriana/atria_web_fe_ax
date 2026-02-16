import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProductDetailSkeleton() {
  return (
    <div className="w-full flex flex-col items-center px-0 md:px-5 lg:px-10 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="w-full max-w-6xl hidden md:flex px-0">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <Skeleton className="h-4 w-12" />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <Skeleton className="h-4 w-24" />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <Skeleton className="h-4 w-24" />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <Skeleton className="h-4 w-24" />
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <Skeleton className="h-4 w-24" />
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="max-w-6xl md:mt-6 w-full">
        <div className="w-full flex flex-col items-center">
          <div className="w-full flex flex-col lg:flex-row lg:justify-center gap-4 md:gap-10">
            {/* Image Gallery Skeleton */}
            <div className="lg:w-2/5">
              <div className="space-y-2">
                <Skeleton className="aspect-square w-full md:rounded-sm" />
                <div className="md:grid grid-cols-5 gap-2 hidden">
                  <Skeleton className="w-full aspect-square rounded" />
                  <Skeleton className="w-full aspect-square rounded" />
                  <Skeleton className="w-full aspect-square rounded" />
                  <Skeleton className="w-full aspect-square rounded" />
                  <Skeleton className="w-full aspect-square rounded" />
                </div>
              </div>
            </div>

            {/* Product Info Skeleton */}
            <div className="space-y-5 lg:w-3/5 px-4 md:px-0">
              <div>
                <Skeleton className="h-6 w-24 mb-2 rounded-sm" />
                <Skeleton className="h-9 w-full md:w-4/5 mb-2.5" />
                <Skeleton className="h-5 w-40" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-baseline gap-2 mb-4">
                  <Skeleton className="h-9 w-48" />
                  <Skeleton className="h-6 w-36" />
                </div>
                <Skeleton className="h-5 w-24 rounded-sm" />
              </div>
              <div className="mt-1 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
              </div>
              <div className="space-y-4 pt-1">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-9 w-28 rounded-sm" />
                  <Skeleton className="h-4 w-24" />
                </div>
                <div className="flex flex-col md:flex-row gap-3">
                  <Skeleton className="h-11 grow rounded-sm" />
                  <div className="flex gap-3">
                    <Skeleton className="h-11 w-11 rounded-sm" />
                    <Skeleton className="h-11 w-11 rounded-sm" />
                  </div>
                </div>
              </div>
              <div className="grid gap-3 pt-2">
                <div className="w-full grid grid-cols-2 gap-3">
                  <Skeleton className="h-16 rounded-sm" />
                  <Skeleton className="h-16 rounded-sm" />
                </div>
                <Skeleton className="h-16 rounded-sm" />
              </div>

              {/* Accordion Skeleton */}
              <div className="w-full space-y-2 pt-2">
                <Skeleton className="h-12 w-full rounded-sm" />
                <Skeleton className="h-12 w-full rounded-sm" />
                <Skeleton className="h-12 w-full rounded-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
