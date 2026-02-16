"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChevronRight, ChevronLeft, Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { type NewAddressForm, type SelectedLocation } from "./types";
import dynamic from "next/dynamic";
import { CreateAddressPayload } from "@/lib/api/user/user-api";

const AddressInformationStep = dynamic(
  () => import("./AddressInformationStep"),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="w-4 h-4 animate-spin" />
      </div>
    ),
  }
);

const MapLocationStep = dynamic(() => import("./MapLocationStep"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-40">
      <Loader2 className="w-4 h-4 animate-spin" />
    </div>
  ),
});

const AddressConfirmationStep = dynamic(
  () => import("./AddressConfirmationStep"),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="w-4 h-4 animate-spin" />
      </div>
    ),
  }
);

interface StepContentProps {
  currentStep: number;
  formData: NewAddressForm;
  onInputChange: (field: keyof NewAddressForm, value: string | boolean) => void;
  selectedLocation: SelectedLocation | null;
  onLocationSelect: (location: SelectedLocation) => void;
  provinceOpen: boolean;
  setProvinceOpen: (open: boolean) => void;
  cityOpen: boolean;
  setCityOpen: (open: boolean) => void;
  suburbOpen: boolean;
  setSuburbOpen: (open: boolean) => void;
  areaOpen: boolean;
  setAreaOpen: (open: boolean) => void;
}

const StepContent: React.FC<StepContentProps> = ({
  currentStep,
  formData,
  onInputChange,
  selectedLocation,
  onLocationSelect,
  provinceOpen,
  setProvinceOpen,
  cityOpen,
  setCityOpen,
  suburbOpen,
  setSuburbOpen,
  areaOpen,
  setAreaOpen,
}) => {
  switch (currentStep) {
    case 1:
      return (
        <AddressInformationStep
          formData={formData}
          onInputChange={onInputChange}
          provinceOpen={provinceOpen}
          setProvinceOpen={setProvinceOpen}
          cityOpen={cityOpen}
          setCityOpen={setCityOpen}
          suburbOpen={suburbOpen}
          setSuburbOpen={setSuburbOpen}
          areaOpen={areaOpen}
          setAreaOpen={setAreaOpen}
        />
      );

    case 2:
      return (
        <MapLocationStep
          selectedLocation={selectedLocation}
          onLocationSelect={onLocationSelect}
        />
      );

    case 3:
      return (
        <AddressConfirmationStep
          formData={formData}
          selectedLocation={selectedLocation}
          onInputChange={onInputChange}
        />
      );

    default:
      return null;
  }
};

interface AddNewAddressDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAddress: (address: CreateAddressPayload) => void;
}

export default function AddNewAddressDialog({
  isOpen,
  onClose,
  onAddAddress,
}: AddNewAddressDialogProps) {
  const [currentStep, setCurrentStep] = useState(1);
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
  const [selectedLocation, setSelectedLocation] =
    useState<SelectedLocation | null>(null);

  const [provinceOpen, setProvinceOpen] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [suburbOpen, setSuburbOpen] = useState(false);
  const [areaOpen, setAreaOpen] = useState(false);

  const steps = [
    {
      id: 1,
      title: "Informasi Alamat",
      description: "Isi data alamat lengkap",
    },
    {
      id: 2,
      title: "Lokasi di Peta",
      description: "Tentukan titik lokasi yang tepat",
    },
    {
      id: 3,
      title: "Konfirmasi Alamat",
      description: "Periksa kembali alamat Anda",
    },
  ];

  const handleInputChange = (
    field: keyof NewAddressForm,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLocationSelect = (location: SelectedLocation) => {
    setSelectedLocation(location);
    setFormData((prev) => ({
      ...prev,
      coordinates: {
        lat: location.lat || 0,
        lng: location.lng || 0,
      },
    }));
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        return (
          formData.label &&
          formData.recipientName &&
          formData.phone &&
          formData.addressType &&
          formData.address &&
          formData.provinceId &&
          formData.cityId &&
          formData.suburbId &&
          formData.areaId &&
          formData.postalCode
        );
      case 2:
        return selectedLocation !== null;
      case 3:
        return true; // All validations should be done in previous steps
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSave = () => {
    if (validateStep(3)) {
      const newAddress: CreateAddressPayload = {
        addressType: formData.addressType,
        label: formData.label,
        receiverName: formData.recipientName,
        receiverNumber: formData.phone,
        completeAddress: formData.address,
        province: formData.provinceName,
        city: formData.cityName,
        suburb: formData.suburbName,
        urbanVillage: formData.areaName,
        postalCode: formData.postalCode,
        courierNote: formData.courierNote,
        mapsInfo: {
          address: selectedLocation?.address || formData.address,
          placeId: selectedLocation?.placeId || "", // You might want to store this from the location selection,
          coordinates: {
            lat: selectedLocation?.lat || 0,
            lng: selectedLocation?.lng || 0,
          },
        },
        isPrimary: formData.isPrimary,
      };
      onAddAddress(newAddress);
      onClose();
      // Reset form
      setCurrentStep(1);
      setFormData({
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
      setSelectedLocation(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full h-dvh md:max-w-2xl md:max-h-[90vh] rounded-none md:rounded-sm overflow-y-auto px-4 py-12 md:p-6">
        <DialogHeader className="pb-4 bg-red-00">
          <DialogTitle className="text-xl font-semibold">
            Tambah Alamat Baru
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-600">
            Langkah {currentStep} dari {steps.length}:{" "}
            {steps[currentStep - 1]?.description}
          </DialogDescription>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex items-center justify-center mb-8 px-4">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "size-8 md:size-10 rounded-full flex items-center justify-center text-sm font-medium border-2 transition-all",
                    currentStep >= step.id
                      ? "bg-sunshine text-black border-sunshine"
                      : "bg-white text-gray-400 border-gray-300"
                  )}
                >
                  {currentStep > step.id ? (
                    <Check className="size-4 md:size-5" />
                  ) : (
                    step.id
                  )}
                </div>
                <div className="mt-2 text-center">
                  <p
                    className={cn(
                      "text-xs font-medium",
                      currentStep >= step.id ? "text-black" : "text-gray-400"
                    )}
                  >
                    {step.title}
                  </p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "w-8 md:w-16 h-0.5 mx-4 mt-[-24px] md:mt-[-32px] transition-all",
                    currentStep > step.id ? "bg-sunshine" : "bg-gray-300"
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <div className="mb-8 px-1">
          <StepContent
            currentStep={currentStep}
            formData={formData}
            onInputChange={handleInputChange}
            selectedLocation={selectedLocation}
            onLocationSelect={handleLocationSelect}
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

        <DialogFooter className="flex flex-row justify-between items-center pt-4 border-t">
          <div className="flex items-center">
            {currentStep > 1 && (
              <Button
                variant="outline"
                onClick={handleBack}
                className="flex items-center gap-2"
                size="lg"
              >
                <ChevronLeft className="w-4 h-4" />
                Kembali
              </Button>
            )}
          </div>

          <div className="flex gap-3">
            {currentStep < 3 ? (
              <Button
                onClick={handleNext}
                disabled={!validateStep(currentStep)}
                variant="default_black"
                className="flex items-center gap-2 min-w-[120px]"
                size="lg"
              >
                Lanjut
                <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSave}
                variant={"default_black"}
                disabled={!validateStep(currentStep)}
                className="min-w-[140px]"
                size="lg"
              >
                Simpan Alamat
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
