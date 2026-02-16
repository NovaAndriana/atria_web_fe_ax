import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function ProductGridSkeleton({
  count = 12,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2 md:gap-4",
        className
      )}
    >
      {Array.from({ length: count }).map((_, i) => (
        <Card
          key={i}
          className="group relative flex h-full flex-col overflow-hidden rounded-sm border border-black/10 bg-white shadow-none py-0"
        >
          <div className="relative aspect-square w-full overflow-hidden">
            <Skeleton className="h-full w-full" />
          </div>
          <CardContent className="flex flex-1 flex-col p-3 md:p-4">
            <Skeleton className="h-4 w-full mb-2" />
            <Skeleton className="h-4 w-3/4 mb-3" />
            <div className="flex items-center gap-1 mb-3">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-8" />
            </div>
            <Skeleton className="h-3 w-20 mb-2" />
            <div className="mt-auto pt-2">
              <Skeleton className="h-5 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
