"use client";

import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { type NewAddressForm, type SelectedLocation } from "./types";

interface AddressConfirmationStepProps {
  formData: NewAddressForm;
  selectedLocation: SelectedLocation | null;
  onInputChange: (field: keyof NewAddressForm, value: string | boolean) => void;
}

export default function AddressConfirmationStep({
  formData,
  selectedLocation,
  onInputChange,
}: AddressConfirmationStepProps) {
  return (
    <div className="space-y-6">
      <h3 className="md:text-lg font-semibold">Konfirmasi Alamat</h3>

      <div className="bg-gray-50 rounded-sm p-4 space-y-3">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs md:text-sm text-gray-600">Label Alamat</p>
            <p className="font-medium text-sm md:text-base">
              {formData.label || "-"}
            </p>
          </div>
          <div>
            <p className="text-xs md:text-sm text-gray-600">Jenis Alamat</p>
            <p className="font-medium">{formData.addressType || "-"}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs md:text-sm text-gray-600">Nama Penerima</p>
            <p className="font-medium">{formData.recipientName || "-"}</p>
          </div>
          <div>
            <p className="text-xs md:text-sm text-gray-600">Nomor HP</p>
            <p className="font-medium">{formData.phone || "-"}</p>
          </div>
        </div>

        <div>
          <p className="text-xs md:text-sm text-gray-600">Alamat Lengkap</p>
          <p className="font-medium">{formData.address || "-"}</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs md:text-sm text-gray-600">Provinsi</p>
            <p className="font-medium">{formData.provinceName || "-"}</p>
          </div>
          <div>
            <p className="text-xs md:text-sm text-gray-600">Kota/Kabupaten</p>
            <p className="font-medium">{formData.cityName || "-"}</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs md:text-sm text-gray-600">Kecamatan</p>
            <p className="font-medium">{formData.suburbName || "-"}</p>
          </div>
          <div>
            <p className="text-xs md:text-sm text-gray-600">Kelurahan</p>
            <p className="font-medium">{formData.areaName || "-"}</p>
          </div>
        </div>

        <div>
          <p className="text-xs md:text-sm text-gray-600">Kode Pos</p>
          <p className="font-medium">{formData.postalCode || "-"}</p>
        </div>

        {formData.courierNote && (
          <div>
            <p className="text-xs md:text-sm text-gray-600">Nota Kurir</p>
            <p className="font-medium">{formData.courierNote}</p>
          </div>
        )}

        {selectedLocation && (
          <div>
            <p className="text-xs md:text-sm text-gray-600">
              Koordinat Pinpoint
            </p>
            <p className="font-medium text-xs text-green-600">
              ✓ {selectedLocation.lat?.toFixed(6) || "-"},{" "}
              {selectedLocation.lng?.toFixed(6) || "-"}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="setAsDefault"
          checked={formData.isPrimary}
          onCheckedChange={(checked) =>
            onInputChange("isPrimary", Boolean(checked))
          }
        />
        <Label htmlFor="setAsDefault" className="text-xs md:text-sm">
          Jadikan sebagai alamat utama
        </Label>
      </div>
    </div>
  );
}
