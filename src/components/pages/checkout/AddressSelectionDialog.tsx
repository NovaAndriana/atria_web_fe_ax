"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import AddNewAddressDialog from "./AddNewAddressDialog";
import EditAddressDialog, {
  type UpdateAddressPayload,
} from "./EditAddressDialog"; // Import the new component
import {
  ApiUserAddress,
  type DeliveryAddress,
} from "@/lib/api/user/user-schema";
import { useSelectAddress } from "@/lib/api/user/user-hooks";
import { CreateAddressPayload } from "@/lib/api/user/user-api";

interface AddressSelectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  addresses: DeliveryAddress[];
  selectedAddressId: string;
  onSelectAddress: (id: string) => void;
  onAddAddress: (address: CreateAddressPayload) => void;
  onUpdateAddress: (address: UpdateAddressPayload) => void; // Add prop for updating
}

const AddressCard = ({
  address,
  isSelected,
  onSelect,
  onEdit, // Add onEdit prop
}: {
  address: DeliveryAddress;
  isSelected: boolean;
  onSelect: () => void;
  onEdit: () => void; // Define the type
}) => {
  return (
    <div
      onClick={onSelect}
      className={cn(
        "p-4 border rounded-sm cursor-pointer transition-all",
        isSelected
          ? "border-blue-500 bg-blue-50"
          : "border-gray-200 hover:border-gray-300"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-gray-900">{address.name}</h4>
              {address.isPrimary && (
                <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                  Utama
                </span>
              )}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
              onClick={(e) => {
                e.stopPropagation(); // Prevent card selection when clicking edit
                onEdit();
              }}
            >
              <Pencil className="w-3 h-3" />
              Ubah
            </Button>
          </div>
          <p className="text-sm text-gray-600 mb-1">{address.phone}</p>
          <p className="text-sm text-gray-700 mb-1">{address.address}</p>
          <p className="text-sm text-gray-600">
            {address.city}, {address.province} {address.postalCode}
          </p>
        </div>
        <RadioGroupItem value={address.id.toString()} className="mt-1 ml-4" />
      </div>
    </div>
  );
};

export const AddressSelectionDialog = ({
  isOpen,
  onClose,
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  onUpdateAddress, // Receive the update handler
}: AddressSelectionDialogProps) => {
  const [isAddNewDialogOpen, setIsAddNewDialogOpen] = useState(false);
  const [addressToEdit, setAddressToEdit] = useState<ApiUserAddress | null>(
    null
  );
  const selectAddressMutation = useSelectAddress();
  // const updateAddressMutation = useUpdateAddress(); // Example usage of a mutation hook

  const effectiveSelectedAddressId = React.useMemo(() => {
    if (selectedAddressId) return selectedAddressId;
    const selected = addresses.find((addr) => addr.isSelected);
    if (selected) return selected.id.toString();
    return addresses[0]?.id?.toString() || "";
  }, [selectedAddressId, addresses]);

  const handleSelectAndClose = () => {
    onClose();
  };

  const handleSelectAddress = (id: string) => {
    if (id === effectiveSelectedAddressId) return;
    selectAddressMutation.mutate(id, {
      onSuccess: () => onSelectAddress(id),
    });
  };

  const handleAddNewAddress = (newAddress: CreateAddressPayload) => {
    onAddAddress(newAddress);
    setIsAddNewDialogOpen(false);
  };

  const handleUpdateAddress = (updatedAddress: UpdateAddressPayload) => {
    onUpdateAddress(updatedAddress);
    setAddressToEdit(null);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-[calc(100vw-2rem)] md:max-w-2xl px-4 py-6 md:p-6">
          <DialogHeader>
            <DialogTitle>Pilih Alamat Pengiriman</DialogTitle>
            <DialogDescription>
              Pilih alamat pengiriman atau tambah/ubah alamat untuk pesanan
              Anda.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-[60vh] overflow-y-auto p-1">
            <RadioGroup
              value={effectiveSelectedAddressId}
              onValueChange={handleSelectAddress}
              className="space-y-3"
            >
              {addresses.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  isSelected={
                    effectiveSelectedAddressId === address.id.toString()
                  }
                  onSelect={() => handleSelectAddress(address.id.toString())}
                  onEdit={() => setAddressToEdit(address.raw)} // Set the address to edit
                />
              ))}
            </RadioGroup>

            <Button
              variant="outline"
              className="w-full border-dashed border-2 border-gray-300 hover:border-gray-400 h-16"
              onClick={() => setIsAddNewDialogOpen(true)}
            >
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                <p className="font-medium">Tambah Alamat Baru</p>
              </div>
            </Button>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={onClose}>
              Batal
            </Button>
            <Button
              onClick={handleSelectAndClose}
              className="bg-sunshine hover:bg-sunshine/80 text-black"
            >
              Konfirmasi Alamat
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add New Address Dialog */}
      <AddNewAddressDialog
        isOpen={isAddNewDialogOpen}
        onClose={() => setIsAddNewDialogOpen(false)}
        onAddAddress={handleAddNewAddress}
      />

      {/* Edit Address Dialog */}
      <EditAddressDialog
        isOpen={!!addressToEdit}
        onClose={() => setAddressToEdit(null)}
        onUpdateAddress={handleUpdateAddress}
        addressToEdit={addressToEdit as any}
      />
    </>
  );
};
