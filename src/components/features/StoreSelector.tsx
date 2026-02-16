"use client";

import { Check, ChevronDown, Locate, MapPinned } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandInput,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useEffect, useState } from "react";
import { useStoreStore } from "@/stores/store";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { getNearestStore, TGeoCoordinates } from "@/lib/api/store/store-api";
import { useStoreList } from "@/lib/api/store/store-hooks";
import { useTranslations } from "next-intl";

export default function StoreSelector({
  className,
  showLabel = true,
  onSelected,
}: {
  className?: string;
  showLabel?: boolean;
  onSelected?: (store: { name: string; no: number }) => void;
}) {
  const tl = useTranslations();
  const queryClient = useQueryClient();

  const { selectedStore, setSelectedStore } = useStoreStore();
  const [storeOpen, setStoreOpen] = useState<boolean>(false);
  const [userCoordinates, setUserCoordinates] =
    useState<TGeoCoordinates | null>(null);

  const { data: stores, isLoading: isStoresLoading } = useStoreList();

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
      toast.success(tl("Navbar.storePicker.searchingLocation"));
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
        toast.success(tl("Navbar.storePicker.nearestStoreSuccess"));
        setUserCoordinates(null);
        queryClient.invalidateQueries();
      }
    }
    if (isError) {
      toast.error(tl("Navbar.storePicker.nearestStoreError"));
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

  return (
    <Popover open={storeOpen} onOpenChange={setStoreOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="default"
          role="combobox"
          aria-expanded={storeOpen}
          className={cn(
            "w-full justify-between h-11 rounded-l-sm rounded-r-none border-r bg-gray-100 disabled:opacity-100",
            className
          )}
          disabled={isStoresLoading}
        >
          {isStoresLoading || isFindingNearestStore ? (
            <Spinner className="absolute left-3.5 size-4" />
          ) : (
            <MapPinned className="absolute left-3.5 size-4" />
          )}
          <div className="ml-7 w-full pr-3 text-start overflow-hidden">
            {isStoresLoading ? (
              <p className="text-sm font-medium opacity-50">
                {tl("Navbar.storePicker.loadingStores")}
              </p>
            ) : isFindingNearestStore ? (
              <p className="text-sm font-medium opacity-50">
                {tl("Navbar.storePicker.searching")}
              </p>
            ) : selectedStore.name ? (
              <div className="font-medium flex flex-col items-start w-full">
                {showLabel && (
                  <p className="text-[10px]">
                    {tl("Navbar.storePicker.storeLabel")}:{" "}
                  </p>
                )}
                <Tooltip>
                  <TooltipTrigger asChild>
                    <p className="text-xs leading-[1] font-medium truncate w-full">
                      {selectedStore.name}
                    </p>
                  </TooltipTrigger>
                  <TooltipContent className="rounded">
                    <p className="text-sm font-medium w-full">
                      {selectedStore.name}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </div>
            ) : (
              <p className="text-sm font-medium">
                {tl("Navbar.storePicker.selectStore")}
              </p>
            )}
          </div>
          {!isStoresLoading && !isFindingNearestStore && (
            <ChevronDown className="opacity-50 absolute right-2" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[400px] p-0" align="start">
        <Command>
          <CommandInput
            placeholder={tl("Navbar.storePicker.searchPlaceholder")}
            className="h-9"
          />
          <CommandList>
            <CommandEmpty>
              {tl("Navbar.storePicker.storeNotFound")}
            </CommandEmpty>
            <CommandGroup>
              {stores && stores?.length > 0 ? (
                <CommandItem
                  key={"store-select-with-nearest"}
                  className="py-3"
                  onSelect={handleFindNearestStore}
                  disabled={isFindingNearestStore}
                >
                  {isFindingNearestStore ? (
                    <Spinner className="size-4" />
                  ) : (
                    <Locate />
                  )}
                  <div className="flex flex-col items-start">
                    <p className="font-medium">
                      {tl("Navbar.storePicker.selectNearest")}
                    </p>
                    <p className="text-xs text-gray-500">
                      {tl("Navbar.storePicker.findStore")}
                    </p>
                  </div>
                </CommandItem>
              ) : null}
            </CommandGroup>
            <CommandGroup>
              {stores?.map((store) => (
                <CommandItem
                  key={store.ms_name}
                  value={JSON.stringify({
                    name: store.ms_name,
                    no: store.ms_no,
                  })}
                  onSelect={(currentValue) => {
                    const parsed = JSON.parse(currentValue);
                    setSelectedStore({
                      name: parsed.name,
                      no: parsed.no,
                    });
                    setStoreOpen(false);
                    onSelected?.({ name: parsed.name, no: parsed.no });
                    queryClient.invalidateQueries();
                  }}
                >
                  <p className="font-medium">{store.ms_name}</p>
                  <Check
                    className={cn(
                      "ml-auto",
                      selectedStore.name === store.ms_name
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
