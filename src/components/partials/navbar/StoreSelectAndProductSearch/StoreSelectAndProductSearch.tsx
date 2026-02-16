"use client";

import EnhancedProductSearch from "./EnhancedProductSearch";
import StoreSelector from "../../../features/StoreSelector";

export default function StoreSelectAndProductSearch({
  setNavMenuHovered,
}: {
  setNavMenuHovered: (s: boolean) => void;
}) {
  return (
    <div className="w-full flex relative">
      <div className="w-[280px]">
        <StoreSelector />
      </div>
      <div className="flex flex-1">
        <EnhancedProductSearch setNavMenuHovered={setNavMenuHovered} />
      </div>
    </div>
  );
}
