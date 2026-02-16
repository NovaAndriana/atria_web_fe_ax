import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useCart } from "@/lib/api/cart/cart-hooks";
import { cn } from "@/lib/utils";
import { ShoppingCart } from "lucide-react";
import Link from "next/link";

export default function CartButtonMobile() {
  const { cart, isLoading, isFetching } = useCart();

  const totalItems = cart?.flatItems?.length || 0;

  return (
    <Link href="/cart">
      <Button variant="ghost" size="icon" className="text-sm hover:bg-black/5">
        <div className="relative">
          <ShoppingCart
            className={cn(
              "size-5 md:size-6 text-gray-950",
              cart?.flatItems && cart?.flatItems?.length > 0
                ? "fill-gray-950"
                : ""
            )}
          />
          {isLoading || isFetching ? (
            <Spinner className="absolute -top-0.5 -right-0.5 size-1.5" />
          ) : (
            totalItems > 0 && (
              <div
                className={cn(
                  "absolute bg-rose-500 text-white text-[8px] md:text-[10px] font-medium h-4 min-w-4 md:h-5 md:min-w-5 px-1 rounded-full flex items-center justify-center",
                  "-top-2 -right-2 border-2 border-white lg:border-sunshine"
                )}
              >
                {totalItems}
              </div>
            )
          )}
        </div>
      </Button>
    </Link>
  );
}
