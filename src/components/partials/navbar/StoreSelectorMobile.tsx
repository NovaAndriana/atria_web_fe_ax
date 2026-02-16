"use client";

import { Check, ChevronDown, Locate, MapPinned, X, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { useStoreStore } from "@/stores/store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerClose,
} from "@/components/ui/drawer";
import {
  getAllStore,
  getNearestStore,
  TGeoCoordinates,
} from "@/lib/api/store/store-api";
import { useTranslations } from "next-intl";

export default function StoreSelectorMobile({
  className,
}: {
  className?: string;
}) {
  const tl = useTranslations();
  const queryClient = useQueryClient();

  const { selectedStore, setSelectedStore } = useStoreStore();
  const [storeOpen, setStoreOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [userCoordinates, setUserCoordinates] =
    useState<TGeoCoordinates | null>(null);

  const { data: stores, isLoading: isStoresLoading } = useQuery({
    queryKey: ["navbar-store-list"],
    queryFn: () => getAllStore(),
  });

  const {
    data: nearestStoreResponse,
    isLoading: isFindingNearestStore,
    isError,
    isSuccess,
    error,
  } = useQuery({
    queryKey: ["nearestStore", userCoordinates],
    queryFn: () => {
      if (!userCoordinates) {
        throw new Error(tl("Navbar.storePicker.locationError"));
      }
      return getNearestStore(userCoordinates);
    },
    enabled: !!userCoordinates,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Filter stores based on search query
  const filteredStores =
    stores?.filter((store) =>
      store.ms_name.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  // Set default store (221003) when stores are loaded and no store is selected
  useEffect(() => {
    if (stores && stores.length > 0 && !selectedStore.no) {
      const defaultStore = stores.find((store) => store.ms_no === 221003);
      if (defaultStore) {
        setSelectedStore({
          name: defaultStore.ms_name,
          no: defaultStore.ms_no,
        });
      }
    }
  }, [stores, selectedStore.no, setSelectedStore]);

  const getUserLocation = (): Promise<TGeoCoordinates> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error(tl("Navbar.storePicker.geolocationUnsupported")));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) =>
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }),
        (error) => {
          let errorMessage = tl("Navbar.storePicker.locationError");
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = tl("Navbar.storePicker.locationDenied");
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = tl("Navbar.storePicker.locationUnavailable");
              break;
            case error.TIMEOUT:
              errorMessage = tl("Navbar.storePicker.locationTimeout");
              break;
          }
          reject(new Error(errorMessage));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    });
  };

  const handleFindNearestStore = async (): Promise<void> => {
    if (isFindingNearestStore) return;
    try {
      toast.info(tl("Navbar.storePicker.searchingLocation"), {
        description: tl("Navbar.storePicker.locationPermissionNote"),
      });
      const coordinates = await getUserLocation();
      setUserCoordinates(coordinates);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : tl("Navbar.storePicker.locationError");
      toast.error(tl("Navbar.storePicker.locationError"), {
        description: errorMessage,
      });
    }
  };

  useEffect(() => {
    if (isSuccess && nearestStoreResponse) {
      const { success, data } = nearestStoreResponse;
      if (data && success) {
        setSelectedStore({
          name: data.ms_name,
          no: data.ms_no,
        });
        setStoreOpen(false);
        toast.success(tl("Navbar.storePicker.nearestStoreSuccess"), {
          description: tl("Navbar.storePicker.shoppingAt", {
            storeName: data.ms_name,
          }),
        });
        setUserCoordinates(null);
        queryClient.invalidateQueries();
      }
    }
    if (isError) {
      toast.error(tl("Navbar.storePicker.nearestStoreError"), {
        description:
          error?.message || tl("Navbar.storePicker.manualStoreSelection"),
      });
      setUserCoordinates(null);
    }
  }, [
    isSuccess,
    isError,
    nearestStoreResponse,
    error,
    setSelectedStore,
    tl,
    queryClient,
  ]);

  // Reset search when modal closes
  useEffect(() => {
    if (!storeOpen) {
      setSearchQuery("");
    }
  }, [storeOpen]);

  return (
    <div
      className={cn("w-full bg-sunshine lg:hidden text-gray-950", className)}
    >
      <div className="max-w-7xl mx-auto px-5">
        <Button
          variant="ghost"
          className="w-full justify-between h-10 px-3 py-2 hover:bg-sunshine-100 transition-colors"
          disabled={isStoresLoading}
          onClick={() => setStoreOpen(true)}
        >
          <div className="flex items-center gap-2">
            {isStoresLoading || isFindingNearestStore ? (
              <Spinner className="size-3.5" />
            ) : (
              <MapPinned className="size-3.5 text-gray-950" />
            )}
            <div className="text-left">
              {isStoresLoading ? (
                <p className="text-xs font-medium text-gray-500">
                  {tl("Navbar.storePicker.loadingStores")}
                </p>
              ) : isFindingNearestStore ? (
                <p className="text-xs font-medium text-gray-500">
                  {tl("Navbar.storePicker.searching")}
                </p>
              ) : selectedStore.name ? (
                <div className="flex items-center gap-1">
                  <span className="text-xs text-gray-950">
                    {tl("Navbar.storePicker.storeLabel")}:
                  </span>
                  <span className="text-xs font-medium text-gray-900 truncate max-w-[180px]">
                    {selectedStore.name}
                  </span>
                </div>
              ) : (
                <p className="text-xs font-medium text-gray-950">
                  {tl("Navbar.storePicker.selectStore")}
                </p>
              )}
            </div>
          </div>
          {!isStoresLoading && !isFindingNearestStore && (
            <ChevronDown className="size-3.5" />
          )}
        </Button>

        <Drawer open={storeOpen} onOpenChange={setStoreOpen}>
          <DrawerContent className="h-[70vh]">
            <DrawerHeader className="pb-3 border-b flex-shrink-0">
              <div className="flex items-center justify-between">
                <DrawerTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <MapPinned className="size-4 text-sunshine-600" />
                  {tl("Navbar.storePicker.selectStore")}
                </DrawerTitle>
                <DrawerClose asChild>
                  <Button size="icon" variant="ghost">
                    <X className="size-4" />
                  </Button>
                </DrawerClose>
              </div>
            </DrawerHeader>

            {/* Search Input */}
            <div className="p-4 border-b flex-shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 size-4 text-gray-400" />
                <Input
                  placeholder={tl("Navbar.storePicker.searchPlaceholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 pl-9"
                />
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-4 space-y-3">
                {/* Find Nearest Store Option */}
                {stores && stores.length > 0 && !searchQuery && (
                  <Button
                    variant="outline"
                    className="w-full justify-start h-auto p-3"
                    onClick={handleFindNearestStore}
                    disabled={isFindingNearestStore}
                  >
                    <div className="flex items-center gap-3 w-full">
                      {isFindingNearestStore ? (
                        <Spinner className="size-4" />
                      ) : (
                        <div className="p-1.5 bg-sunshine-100 rounded-full">
                          <Locate className="size-3.5 text-sunshine-600" />
                        </div>
                      )}
                      <div className="flex flex-col items-start flex-1 text-left">
                        <p className="font-medium text-gray-900 text-sm">
                          {tl("Navbar.storePicker.selectNearest")}
                        </p>
                        <p className="text-xs text-gray-500">
                          {tl("Navbar.storePicker.findStore")}
                        </p>
                      </div>
                    </div>
                  </Button>
                )}

                {/* Loading State */}
                {isStoresLoading && (
                  <div className="text-center py-8">
                    <Spinner className="size-8 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">
                      {tl("Navbar.storePicker.loadingStores")}
                    </p>
                  </div>
                )}

                {/* No Results State */}
                {!isStoresLoading &&
                  filteredStores.length === 0 &&
                  searchQuery && (
                    <div className="text-center py-8">
                      <MapPinned className="size-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">
                        {tl("Navbar.storePicker.storeNotFound")}
                      </p>
                    </div>
                  )}

                {/* No Stores Available */}
                {!isStoresLoading && !stores?.length && !searchQuery && (
                  <div className="text-center py-8">
                    <MapPinned className="size-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">No stores available</p>
                  </div>
                )}

                {/* Store List */}
                <div className="space-y-2">
                  {!isStoresLoading &&
                    filteredStores.map((store) => (
                      <Button
                        key={store.ms_name}
                        variant={
                          selectedStore.name === store.ms_name
                            ? "default"
                            : "ghost"
                        }
                        className="w-full justify-start h-auto p-3"
                        onClick={() => {
                          setSelectedStore({
                            name: store.ms_name,
                            no: store.ms_no,
                          });
                          setStoreOpen(false);
                          queryClient.invalidateQueries();
                        }}
                      >
                        <div className="flex items-center gap-3 w-full">
                          <div
                            className={cn(
                              "p-1.5 rounded-full",
                              selectedStore.name === store.ms_name
                                ? "bg-black/10"
                                : "bg-gray-100"
                            )}
                          >
                            <MapPinned
                              className={cn(
                                "size-3.5",
                                selectedStore.name === store.ms_name
                                  ? "text-black"
                                  : "text-gray-600"
                              )}
                            />
                          </div>
                          <div className="flex-1 text-left">
                            <p
                              className={cn(
                                "font-medium text-sm",
                                selectedStore.name === store.ms_name
                                  ? "text-black"
                                  : "text-gray-900"
                              )}
                            >
                              {store.ms_name}
                            </p>
                          </div>
                          <Check
                            className={cn(
                              "size-4",
                              selectedStore.name === store.ms_name
                                ? "opacity-100 text-black"
                                : "opacity-0"
                            )}
                          />
                        </div>
                      </Button>
                    ))}
                </div>
              </div>
            </div>
          </DrawerContent>
        </Drawer>
      </div>
    </div>
  );
}
