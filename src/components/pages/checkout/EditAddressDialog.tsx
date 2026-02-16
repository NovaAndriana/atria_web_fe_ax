"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { type CreateAddressPayload } from "@/lib/api/user/user-api";
import { type NewAddressForm, type SelectedLocation } from "./types";
import { ApiUserAddress } from "@/lib/api/user/user-schema";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

export interface UpdateAddressPayload extends CreateAddressPayload {
  id: string;
}

const AddressInformationStep = dynamic(
  () => import("./AddressInformationStep"),
  {
    ssr: false,
    loading: () => <Loader2 className="animate-spin" />,
  }
);
const MapLocationStep = dynamic(() => import("./MapLocationStep"), {
  ssr: false,
  loading: () => <Loader2 className="animate-spin" />,
});

interface EditAddressDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdateAddress: (address: UpdateAddressPayload) => void;
  addressToEdit: ApiUserAddress | null;
}

export default function EditAddressDialog({
  isOpen,
  onClose,
  onUpdateAddress,
  addressToEdit,
}: EditAddressDialogProps) {
  // State for all form inputs
  const [formData, setFormData] = useState<NewAddressForm>({
    label: "",
    recipientName: "",
    phone: "",
    addressType: "",
    address: "",
    provinceId: "",
    provinceName: "",
    cityId: "",
    cityName: "",
    suburbId: "",
    suburbName: "",
    areaId: "",
    areaName: "",
    postalCode: "",
    courierNote: "",
    isPrimary: false,
  });
  // State for the map's selected location
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocation | null>(null);

  // State for location dropdowns
  const [provinceOpen, setProvinceOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [suburbOpen, setSuburbOpen] = useState(false);
  const [areaOpen, setAreaOpen] = useState(false);

  // Effect to populate the form when an address is selected for editing
  useEffect(() => {
    if (addressToEdit) {
      setFormData({
        label: addressToEdit.mua_label,
        recipientName: addressToEdit.mua_receiver_name,
        phone: addressToEdit.mua_receiver_number,
        addressType: addressToEdit.mua_type,
        address: addressToEdit.mua_complete_address,
        provinceId: addressToEdit.mua_provinces,
        provinceName: addressToEdit.mua_provinces,
        cityId: addressToEdit.mua_city,
        cityName: addressToEdit.mua_city,
        suburbId: addressToEdit.mua_sub_district,
        suburbName: addressToEdit.mua_sub_district,
        areaId: addressToEdit.mua_urban_village,
        areaName: addressToEdit.mua_sub_district,
        postalCode: addressToEdit.mua_postal_codes,
        courierNote: addressToEdit.mua_courier_note || "",
        isPrimary: addressToEdit.mua_is_primary,
      });

      // Populate map location if coordinates are available
      if (addressToEdit.mua_maps_info) {
        setSelectedLocation({
          placeId: addressToEdit.mua_maps_info?.placeId || "",
          address: addressToEdit.mua_maps_info?.address || "",
          lat: addressToEdit.mua_maps_info?.coordinates?.lat || 0,
          lng: addressToEdit.mua_maps_info?.coordinates?.lng || 0,
        });
      }
    }
  }, [addressToEdit]);

  // Handler to update form data on input change
  const handleInputChange = (
    field: keyof NewAddressForm,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Handler to update location from the map component
  const handleLocationSelect = (location: SelectedLocation) => {
    setSelectedLocation(location);
    setFormData((prev) => ({
      ...prev,
      coordinates: { lat: location.lat || 0, lng: location.lng || 0 },
    }));
  };

  // Memoized validation to check if the form is ready for submission
  const isFormValid = useMemo(() => {
    return (
      formData.label ||
      formData.recipientName ||
      formData.phone ||
      formData.addressType ||
      formData.address ||
      formData.provinceId ||
      formData.cityId ||
      formData.suburbId ||
      formData.areaId ||
      formData.postalCode ||
      selectedLocation // Also require a map location to be set
    );
  }, [formData, selectedLocation]);

  const handleSave = () => {
    if (!isFormValid || !addressToEdit) return;

    const updatedAddress: UpdateAddressPayload = {
      id: addressToEdit.mua_id.toString(),
      label: formData.label,
      receiverName: formData.recipientName,
      receiverNumber: formData.phone,
      completeAddress: formData.address,
      province: formData.provinceName,
      city: formData.cityName,
      suburb: formData.suburbName,
      urbanVillage: formData.areaName,
      postalCode: formData.postalCode,
      addressType: formData.addressType,
      courierNote: formData.courierNote,
      mapsInfo: {
        address: selectedLocation?.address || formData.address,
        placeId: selectedLocation?.placeId || "",
        coordinates: {
          lat: selectedLocation?.lat || 0,
          lng: selectedLocation?.lng || 0,
        },
      },
      isPrimary: formData.isPrimary,
    };
    onUpdateAddress(updatedAddress);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full h-dvh md:max-h-[90vh] md:max-w-2xl rounded-none md:rounded-sm py-12 md:py-8">
        <DialogHeader className="pb-4 flex flex-col items-start text-start  ">
          <DialogTitle className="text-xl font-semibold">
            Ubah Alamat
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            Perbarui detail alamat pengiriman Anda. Pastikan semua data sudah
            benar.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="h-[60vh]">
          <div className="w-full flex flex-col gap-8">
            <div className="space-y-6">
              <AddressInformationStep
                formData={formData}
                onInputChange={handleInputChange}
                provinceOpen={provinceOpen}
                setProvinceOpen={setProvinceOpen}
                cityOpen={cityOpen}
                setCityOpen={setCityOpen}
                suburbOpen={suburbOpen}
                setSuburbOpen={setSuburbOpen}
                areaOpen={areaOpen}
                setAreaOpen={setAreaOpen}
              />
            </div>
            <div className="space-y-6">
              <MapLocationStep
                selectedLocation={selectedLocation}
                onLocationSelect={handleLocationSelect}
              />
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="pt-4 border-t mt-4">
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={handleSave}
            disabled={!isFormValid}
            variant="default_black"
          >
            Simpan Perubahan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
