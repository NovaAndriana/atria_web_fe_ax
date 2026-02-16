import { Skeleton } from "@/components/ui/skeleton";

export default function VoucherCardSkeleton() {
  return (
    <div
      className="relative overflow-hidden rounded-sm border border-gray-200 bg-white shadow-sm flex"
      style={{
        maskImage: `radial-gradient(circle at 0% 0%, transparent 5px, black 4px), radial-gradient(circle at 0% 10%, transparent 5px, black 4px), radial-gradient(circle at 0% 20%, transparent 5px, black 4px), radial-gradient(circle at 0% 30%, transparent 5px, black 4px), radial-gradient(circle at 0% 40%, transparent 5px, black 4px), radial-gradient(circle at 0% 50%, transparent 5px, black 4px), radial-gradient(circle at 0% 60%, transparent 5px, black 4px), radial-gradient(circle at 0% 70%, transparent 5px, black 4px), radial-gradient(circle at 0% 80%, transparent 5px, black 4px), radial-gradient(circle at 0% 90%, transparent 5px, black 4px), radial-gradient(circle at 0% 100%, transparent 5px, black 4px)`,
        maskComposite: "intersect",
        WebkitMaskImage: `radial-gradient(circle at 0% 0%, transparent 5px, black 5px), radial-gradient(circle at 0% 10%, transparent 5px, black 5px), radial-gradient(circle at 0% 20%, transparent 5px, black 5px), radial-gradient(circle at 0% 30%, transparent 5px, black 5px), radial-gradient(circle at 0% 40%, transparent 5px, black 5px), radial-gradient(circle at 0% 50%, transparent 5px, black 5px), radial-gradient(circle at 0% 60%, transparent 5px, black 5px), radial-gradient(circle at 0% 70%, transparent 5px, black 5px), radial-gradient(circle at 0% 80%, transparent 5px, black 5px), radial-gradient(circle at 0% 90%, transparent 5px, black 5px), radial-gradient(circle at 0% 100%, transparent 5px, black 5px)`,
        WebkitMaskComposite: "source-in",
      }}
    >
      <div className="w-28 bg-gray-200 animate-pulse shrink-0" />
      <div className="p-4 flex-1 space-y-2">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-3/5" />
        </div>
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-2/5" />
        <div className="pt-3 flex justify-between items-center">
          <Skeleton className="h-7 w-1/3" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      </div>
    </div>
  );
}
