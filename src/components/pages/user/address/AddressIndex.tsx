"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import AddNewAddressDialog from "@/components/pages/checkout/AddNewAddressDialog";
import EditAddressDialog, {
  type UpdateAddressPayload,
} from "@/components/pages/checkout/EditAddressDialog";
import {
  ApiUserAddress,
  type DeliveryAddress,
} from "@/lib/api/user/user-schema";
import {
  useUserAddresses,
  useAddAddress,
  useUpdateAddress,
  useDeleteAddress, // Import the delete hook
} from "@/lib/api/user/user-hooks";
import { CreateAddressPayload } from "@/lib/api/user/user-api";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

// AddressCard Component with Delete Button
const AddressCard = ({
  address,
  onEdit,
  onDelete, // Add onDelete prop
}: {
  address: DeliveryAddress;
  onEdit: () => void;
  onDelete: () => void; // Define the type
}) => {
  return (
    <Card className={cn("p-4 border rounded-sm transition-all")}>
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
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1 text-gray-600 hover:text-gray-700"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit();
                }}
              >
                <Pencil className="w-3 h-3" />
                Ubah
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1 text-red-600 hover:text-red-700"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete();
                }}
              >
                <Trash2 className="w-3 h-3" />
                Hapus
              </Button>
            </div>
          </div>
          <p className="text-sm text-gray-600 mb-1">{address.phone}</p>
          <p className="text-sm text-gray-700 mb-1">{address.address}</p>
          <p className="text-sm text-gray-600">
            {address.city}, {address.province} {address.postalCode}
          </p>
        </div>
      </div>
    </Card>
  );
};

// Main AddressIndex Page
export default function AddressIndex() {
  const { data: addressList, isLoading } = useUserAddresses();
  const addAddressMutation = useAddAddress();
  const updateAddressMutation = useUpdateAddress();
  const deleteAddressMutation = useDeleteAddress();

  const [isAddNewDialogOpen, setIsAddNewDialogOpen] = useState(false);
  const [addressToEdit, setAddressToEdit] = useState<ApiUserAddress | null>(
    null
  );
  const [addressToDeleteId, setAddressToDeleteId] = useState<string | null>(
    null
  );

  const isAddressLimitReached = addressList ? addressList.length >= 5 : false;

  if (isLoading) {
    return (
      <div className="p-6 text-center">
        <p>Loading addresses...</p>
      </div>
    );
  }

  const handleAddNewAddress = (newAddress: CreateAddressPayload) => {
    addAddressMutation.mutate(newAddress, {
      onSuccess: () => {
        setIsAddNewDialogOpen(false);
      },
    });
  };

  const handleUpdateAddress = (updatedAddress: UpdateAddressPayload) => {
    updateAddressMutation.mutate(updatedAddress, {
      onSuccess: () => {
        setAddressToEdit(null);
      },
    });
  };

  const handleDeleteAddress = () => {
    if (!addressToDeleteId) return;
    deleteAddressMutation.mutate(addressToDeleteId, {
      onSuccess: () => {
        setAddressToDeleteId(null); // Close the dialog
      },
    });
  };

  return (
    <>
      <div>
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-lg md:text-2xl font-semibold">Alamat Saya</h1>
          <Button
            onClick={() => {
              if (isAddressLimitReached) {
                toast.error("Anda hanya dapat memiliki maksimal 5 alamat.");
                return;
              }
              setIsAddNewDialogOpen(true);
            }}
            variant="default_black"
            className="flex items-center gap-2 text-xs md:text-sm"
            disabled={isAddressLimitReached}
          >
            <Plus className="w-5 h-5" />
            <span>Tambah Alamat Baru</span>
          </Button>
        </div>

        {isAddressLimitReached && (
          <div className="mb-4 p-4 bg-sunshine-100 text-sunshine-800 border border-sunshine-400 rounded-sm">
            <p className="font-medium text-sm md:text-base">
              Anda telah mencapai batas maksimum 5 alamat.
            </p>
            <p className="text-xs md:text-sm">
              Hapus alamat yang tidak digunakan untuk dapat menambah alamat
              baru.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-4">
          {addressList && addressList.length > 0 ? (
            addressList.map((address: DeliveryAddress) => (
              <AddressCard
                key={address.id}
                address={address}
                onEdit={() => setAddressToEdit(address.raw)}
                onDelete={() =>
                  setAddressToDeleteId(address.raw.mua_id.toString())
                }
              />
            ))
          ) : (
            <div className="text-center py-10 border-2 border-dashed rounded-sm">
              <p className="text-gray-500">Anda belum memiliki alamat.</p>
              <p className="text-gray-500">
                Silakan tambahkan alamat baru untuk memulai.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <AddNewAddressDialog
        isOpen={isAddNewDialogOpen}
        onClose={() => setIsAddNewDialogOpen(false)}
        onAddAddress={handleAddNewAddress}
      />

      {addressToEdit && (
        <EditAddressDialog
          isOpen={!!addressToEdit}
          onClose={() => setAddressToEdit(null)}
          onUpdateAddress={handleUpdateAddress}
          addressToEdit={addressToEdit}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!addressToDeleteId}
        onOpenChange={(isOpen) => !isOpen && setAddressToDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Alamat ini akan dihapus
              secara permanen dari akun Anda.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAddress}
              className="bg-red-50 text-red-500 hover:bg-red-100"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
