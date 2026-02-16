"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import ProductGridSkeleton from "../../products/ProductGridSkeleton";
import ResellerCatalogItemCard from "./ResellerCatalogItemCard";
import { Frown } from "lucide-react";
import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import { useResellerUUID } from "@/lib/api/reseller/reseller-hooks";
import { fetchResellerCatalog } from "@/lib/api/reseller/reseller-api";
import type { TCatalogItem } from "@/lib/api/reseller/reseller-catalog-schema";

export default function ResellerCatalogIndex() {
  const { data: membershipInfo } = useMembershipInfo();
  const reseller_uuid = useResellerUUID(membershipInfo?.mmi_user_uuid);

  const [items, setItems] = useState<TCatalogItem[]>([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(5); // tampilkan 5 per klik
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);

  const appendItems = (incoming: TCatalogItem[]) => {
    setItems((prev) => {
      const map = new Map<number, TCatalogItem>();
      prev.forEach((it) => map.set(it.id, it));
      incoming.forEach((it) => map.set(it.id, it));
      return Array.from(map.values());
    });
  };

  // reload halaman pertama (dipakai saat awal & setelah delete)
  const reloadFirstPage = useCallback(async () => {
    if (!reseller_uuid) return;
    setIsLoading(true);
    setError(null);
    setPage(1);
    try {
      const firstBatch = await fetchResellerCatalog({
        reseller_uuid,
        page: String(1),
        limit: String(limit),
      });
      // replace items (bukan append)
      setItems(firstBatch);
      setHasMore(firstBatch.length === limit);
    } catch (e: any) {
      setError(e?.message || "Gagal memuat katalog");
    } finally {
      setIsLoading(false);
    }
  }, [reseller_uuid, limit]);

  useEffect(() => {
    if (!reseller_uuid) return;
    reloadFirstPage();
  }, [reseller_uuid, reloadFirstPage]);

  const handleLoadMore = async () => {
    if (!reseller_uuid || isLoadingMore) return;
    setIsLoadingMore(true);
    setError(null);
    try {
      const nextPage = page + 1;
      const batch = await fetchResellerCatalog({
        reseller_uuid,
        page: String(nextPage),
        limit: String(limit),
      });
      appendItems(batch);
      setPage(nextPage);
      setHasMore(batch.length === limit);
    } catch (e: any) {
      setError(e?.message || "Gagal memuat data berikutnya");
    } finally {
      setIsLoadingMore(false);
    }
  };

  // dipanggil card ketika delete sukses
  const handleDeleted = (sku: string) => {
    // 1) hapus instant dari UI
    setItems((prev) => prev.filter((it) => it.product_sku !== sku));
    // 2) sinkron ke server (halaman pertama)
    reloadFirstPage();
  };

  if (!reseller_uuid) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 min-h-[35rem]">
        <h3 className="text-xl font-semibold text-gray-800">Reseller belum siap</h3>
        <p className="mt-2 text-sm text-gray-600 max-w-sm">
          Mohon tunggu… UUID reseller belum tersedia.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="py-4">
        <ProductGridSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-20 min-h-[35rem]">
        <h3 className="text-xl font-semibold text-gray-800">Oops! Ada Kesalahan</h3>
        <p className="mt-2 text-sm text-gray-600 max-w-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="py-16 min-h-screen container mx-auto px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Katalog Reseller</h1>
        <p className="text-muted-foreground mt-2">
          Berikut adalah produk yang tersedia di katalog Anda. Bagikan link produk
          untuk mendapatkan komisi.
        </p>
      </div>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {items.map((item) => (
            <ResellerCatalogItemCard
              key={item.id}
              item={item}
              onDeleted={handleDeleted} // ⬅️ callback ke parent
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed rounded-sm">
          <Frown className="w-16 h-16 text-gray-500 mb-4" />
          <h3 className="text-xl font-semibold">Katalog Kosong</h3>
          <p className="mt-2 text-sm text-gray-500">
            Anda belum memiliki produk di katalog Anda.
          </p>
        </div>
      )}

      {hasMore && (
        <div className="text-center mt-8">
          <Button onClick={handleLoadMore} disabled={isLoadingMore} variant="outline">
            {isLoadingMore ? "Memuat..." : "Lihat Produk Lainnya"}
          </Button>
        </div>
      )}
    </div>
  );
}
