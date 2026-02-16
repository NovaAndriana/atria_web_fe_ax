"use client";

import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import dynamic from "next/dynamic";
import { TNaviCategoriesResponse } from "@/lib/api/category/category-schema";

const LazyMobileNavMenuContent = dynamic(
  () => import("./MobileNavMenuContent"),
  {
    ssr: false,
  }
);

export default function MobileNavMenu({
  categories,
}: {
  categories: TNaviCategoriesResponse | undefined;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div>
      <Button
        size="icon"
        variant="ghost"
        onClick={() => setMobileMenuOpen(true)}
      >
        <Menu className="size-5" />
        <span className="sr-only">Open mobile menu</span>
      </Button>

      <LazyMobileNavMenuContent
        categories={categories}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
      />
    </div>
  );
}
