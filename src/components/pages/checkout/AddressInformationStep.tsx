"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Home,
  ChevronsUpDown,
  Check,
  Loader2,
  Building2,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useProvinces,
  useCitiesByProvince,
  useSuburbsByCity,
  useAreasBySuburb,
} from "@/lib/api/location/location-hooks";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type NewAddressForm } from "./types";

interface AddressInformationStepProps {
  formData: NewAddressForm;
  onInputChange: (field: keyof NewAddressForm, value: string | boolean) => void;
  provinceOpen: boolean;
  setProvinceOpen: (open: boolean) => void;
  cityOpen: boolean;
  setCityOpen: (open: boolean) => void;
  suburbOpen: boolean;
  setSuburbOpen: (open: boolean) => void;
  areaOpen: boolean;
  setAreaOpen: (open: boolean) => void;
}

export default function AddressInformationStep({
  formData,
  onInputChange,
  provinceOpen,
  setProvinceOpen,
  cityOpen,
  setCityOpen,
  suburbOpen,
  setSuburbOpen,
  areaOpen,
  setAreaOpen,
}: AddressInformationStepProps) {
  const { data: provinces, isLoading: isLoadingProvinces } = useProvinces();
  const { data: cities, isLoading: isLoadingCities } = useCitiesByProvince(
    formData.provinceId || null
  );
  const { data: suburbs, isLoading: isLoadingSuburbs } = useSuburbsByCity(
    formData.cityId || null
  );
  const { data: areas, isLoading: isLoadingAreas } = useAreasBySuburb(
    formData.suburbId || null
  );

  const handleProvinceSelect = (provinceId: string, provinceName: string) => {
    onInputChange("provinceId", provinceId);
    onInputChange("provinceName", provinceName);
    onInputChange("cityId", "");
    onInputChange("cityName", "");
    onInputChange("suburbId", "");
    onInputChange("suburbName", "");
    onInputChange("areaId", "");
    onInputChange("areaName", "");
    setProvinceOpen(false);
  };

  const handleCitySelect = (cityId: string, cityName: string) => {
    onInputChange("cityId", cityId);
    onInputChange("cityName", cityName);
    onInputChange("suburbId", "");
    onInputChange("suburbName", "");
    onInputChange("areaId", "");
    onInputChange("areaName", "");
    setCityOpen(false);
  };

  const handleSuburbSelect = (suburbId: string, suburbName: string) => {
    onInputChange("suburbId", suburbId);
    onInputChange("suburbName", suburbName);
    setSuburbOpen(false);
  };

  const handleAreaSelect = (areaId: string, areaName: string) => {
    onInputChange("areaId", areaId);
    onInputChange("areaName", areaName);
    setAreaOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Label Alamat */}
      <div className="space-y-2">
        <Label htmlFor="label">
          Label Alamat
          <span className="text-red-500">*</span>
        </Label>
        <Input
          id="label"
          placeholder="Rumah, Kantor, Kos, dll"
          className="text-sm md:text-base"
          value={formData.label}
          onChange={(e) => onInputChange("label", e.target.value)}
        />
      </div>

      {/* Nama Penerima */}
      <div className="space-y-2">
        <Label htmlFor="recipientName">
          Nama Penerima
          <span className="text-red-500">*</span>
        </Label>
        <Input
          id="recipientName"
          placeholder="Nama lengkap penerima"
          className="text-sm md:text-base"
          value={formData.recipientName}
          onChange={(e) => onInputChange("recipientName", e.target.value)}
        />
      </div>

      {/* Nomor HP */}
      <div className="space-y-2">
        <Label htmlFor="phone">
          Nomor HP
          <span className="text-red-500">*</span>
        </Label>
        <Input
          id="phone"
          placeholder="08xxxxxxxxxx"
          className="text-sm md:text-base"
          value={formData.phone}
          onChange={(e) => onInputChange("phone", e.target.value)}
        />
      </div>

      {/* Jenis Alamat */}
      <div className="space-y-2">
        <Label>
          Jenis Alamat
          <span className="text-red-500">*</span>
        </Label>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onInputChange("addressType", "Rumah")}
            className={cn(
              "flex items-center gap-1 rounded-sm",
              formData.addressType === "Rumah"
                ? "bg-gray-950 text-white hover:bg-gray-900 hover:text-white"
                : ""
            )}
          >
            <Home className="w-3 h-3" />
            Rumah
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onInputChange("addressType", "Kantor")}
            className={cn(
              "flex items-center gap-1 rounded-sm",
              formData.addressType === "Kantor"
                ? "bg-gray-950 text-white hover:bg-gray-900 hover:text-white"
                : ""
            )}
          >
            <Building2 className="w-3 h-3" />
            Kantor
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onInputChange("addressType", "Lainnya")}
            className={cn(
              "flex items-center gap-1",
              formData.addressType === "Lainnya"
                ? "bg-gray-950 text-white hover:bg-gray-900 hover:text-white"
                : ""
            )}
          >
            <Plus className="w-3 h-3" />
            Lainnya
          </Button>
        </div>
      </div>

      {/* Alamat */}
      <div className="space-y-2">
        <Label htmlFor="address">
          Alamat
          <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="address"
          placeholder="Isi alamat detail anda dengan jelas agar dapat diproses lebih cepat dan diantarkan dengan akurat"
          value={formData.address}
          className="resize-none h-40 text-sm md:text-base"
          onChange={(e) => onInputChange("address", e.target.value)}
          rows={3}
        />
      </div>

      {/* Provinsi */}
      <div className="space-y-2">
        <Label htmlFor="province">
          Provinsi
          <span className="text-red-500">*</span>
        </Label>
        <Popover open={provinceOpen} onOpenChange={setProvinceOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={provinceOpen}
              className="w-full justify-between"
              disabled={isLoadingProvinces}
            >
              {formData.provinceName ||
                (isLoadingProvinces ? "Loading..." : "Pilih Provinsi")}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[var(--radix-popover-trigger-width)] max-w-sm p-0 max-h-72"
            align="start"
            enablePortal={false}
          >
            <Command>
              <CommandInput placeholder="Cari provinsi..." />
              <CommandEmpty>Provinsi tidak ditemukan.</CommandEmpty>
              <CommandGroup>
                <ScrollArea className="h-[200px]">
                  {isLoadingProvinces ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="ml-2 text-sm">Loading...</span>
                    </div>
                  ) : provinces ? (
                    provinces.map((province) => (
                      <CommandItem
                        key={province.id}
                        value={province.name}
                        onSelect={() =>
                          handleProvinceSelect(
                            province.id.toString(),
                            province.name
                          )
                        }
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            formData.provinceId === province.id.toString()
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                        {province.name}
                      </CommandItem>
                    ))
                  ) : (
                    <div className="flex items-center justify-center p-4">
                      <span className="ml-2 text-sm">
                        Provinsi tidak ditemukan
                      </span>
                    </div>
                  )}
                </ScrollArea>
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Kota/Kabupaten */}
      <div className="space-y-2">
        <Label htmlFor="city">
          Kota / Kabupaten
          <span className="text-red-500">*</span>
        </Label>
        <Popover open={cityOpen} onOpenChange={setCityOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={cityOpen}
              className="w-full justify-between"
              disabled={!formData.provinceId}
            >
              {formData.cityName ||
                (isLoadingCities ? "Loading..." : "Pilih Kota/Kabupaten")}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[var(--radix-popover-trigger-width)] max-w-sm p-0"
            align="start"
            enablePortal={false}
          >
            <Command>
              <CommandInput placeholder="Cari kota/kabupaten..." />
              <CommandEmpty>Kota/Kabupaten tidak ditemukan.</CommandEmpty>
              <CommandGroup>
                <ScrollArea className="h-[200px]">
                  {isLoadingCities ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="ml-2 text-sm">Loading...</span>
                    </div>
                  ) : cities ? (
                    cities.map((city) => (
                      <CommandItem
                        key={city.id}
                        value={city.name}
                        onSelect={() =>
                          handleCitySelect(city.id.toString(), city.name)
                        }
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            formData.cityId === city.id.toString()
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                        {city.name}
                      </CommandItem>
                    ))
                  ) : (
                    <div className="flex items-center justify-center p-4">
                      <span className="ml-2 text-sm">
                        Kota/Kabupaten tidak ditemukan
                      </span>
                    </div>
                  )}
                </ScrollArea>
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Kecamatan */}
      <div className="space-y-2">
        <Label htmlFor="district">
          Kecamatan
          <span className="text-red-500">*</span>
        </Label>
        <Popover open={suburbOpen} onOpenChange={setSuburbOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={suburbOpen}
              className="w-full justify-between"
              disabled={!formData.cityId}
            >
              {formData.suburbName ||
                (isLoadingSuburbs ? "Loading..." : "Pilih Kecamatan")}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[var(--radix-popover-trigger-width)] max-w-sm p-0"
            align="start"
            enablePortal={false}
          >
            <Command>
              <CommandInput placeholder="Cari kecamatan..." />
              <CommandEmpty>Kecamatan tidak ditemukan.</CommandEmpty>
              <CommandGroup>
                <ScrollArea className="h-[200px]">
                  {isLoadingSuburbs ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="ml-2 text-sm">Loading...</span>
                    </div>
                  ) : suburbs ? (
                    suburbs.map((suburb) => (
                      <CommandItem
                        key={suburb.id}
                        value={suburb.name}
                        onSelect={() =>
                          handleSuburbSelect(suburb.id.toString(), suburb.name)
                        }
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            formData.suburbId === suburb.id.toString()
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                        {suburb.name}
                      </CommandItem>
                    ))
                  ) : (
                    <div className="flex items-center justify-center p-4">
                      <span className="ml-2 text-sm">
                        Kecamatan tidak ditemukan
                      </span>
                    </div>
                  )}
                </ScrollArea>
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Kelurahan */}
      <div className="space-y-2">
        <Label htmlFor="subDistrict">
          Kelurahan
          <span className="text-red-500">*</span>
        </Label>
        <Popover open={areaOpen} onOpenChange={setAreaOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={areaOpen}
              className="w-full justify-between"
              disabled={!formData.suburbId}
            >
              {formData.areaName ||
                (isLoadingAreas ? "Loading..." : "Pilih Kelurahan")}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className="w-[var(--radix-popover-trigger-width)] max-w-sm p-0"
            align="start"
            enablePortal={false}
          >
            <Command>
              <CommandInput placeholder="Cari kelurahan..." />
              <CommandEmpty>Kelurahan tidak ditemukan.</CommandEmpty>
              <CommandGroup>
                <ScrollArea className="h-[200px]">
                  {isLoadingAreas ? (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="ml-2 text-sm">Loading...</span>
                    </div>
                  ) : areas ? (
                    areas.map((area) => (
                      <CommandItem
                        key={area.id}
                        value={area.name}
                        onSelect={() =>
                          handleAreaSelect(area.id.toString(), area.name)
                        }
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            formData.areaId === area.id.toString()
                              ? "opacity-100"
                              : "opacity-0"
                          )}
                        />
                        {area.name}
                      </CommandItem>
                    ))
                  ) : (
                    <div className="flex items-center justify-center p-4">
                      <span className="ml-2 text-sm">
                        Kelurahan tidak ditemukan
                      </span>
                    </div>
                  )}
                </ScrollArea>
              </CommandGroup>
            </Command>
          </PopoverContent>
        </Popover>
      </div>

      {/* Kode Pos */}
      <div className="space-y-2">
        <Label htmlFor="postalCode">
          Kode Pos
          <span className="text-red-500">*</span>
        </Label>
        <Input
          id="postalCode"
          placeholder="12345"
          className="text-sm md:text-base"
          value={formData.postalCode}
          onChange={(e) => onInputChange("postalCode", e.target.value)}
        />
      </div>

      {/* Nota Kurir */}
      <div className="space-y-2">
        <Label htmlFor="courierNote">Nota Kurir (Opsional)</Label>
        <Textarea
          id="courierNote"
          placeholder="Catatan tambahan untuk kurir (opsional)"
          value={formData.courierNote}
          className="resize-none h-20 text-sm md:text-base"
          onChange={(e) => onInputChange("courierNote", e.target.value)}
          rows={2}
        />
      </div>
    </div>
  );
}
