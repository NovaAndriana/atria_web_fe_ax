"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useMembershipInfo } from "@/lib/api/membership/membership-hooks";
import {
  useReseller,
  useCreateReseller,
  useCheckResellerRequest,
} from "@/lib/api/reseller/reseller-hooks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface JoinResellerButtonProps {
  label: string;
  className?: string; // <- style dari parent (upgrade)
  onSuccess?: () => void;
  reasonDisabled?: string;
  disabled?: boolean;
}

export default function JoinResellerButton({
  label,
  className,
  onSuccess,
  reasonDisabled: reasonDisabledProp,
  disabled: disabledProp,
}: JoinResellerButtonProps) {
  const router = useRouter();

  const { data: membershipInfo, isLoading: isMembershipLoading } =
    useMembershipInfo();
  const userUuid = membershipInfo?.mmi_user_uuid;

  const { data: resellerData, isLoading: isResellerLoading } = useReseller(
    userUuid ?? ""
  );

  const { data: resellerRequestData, isLoading: isResellerRequestLoading } =
    useCheckResellerRequest(userUuid ?? "");

  const createResellerMutation = useCreateReseller();

  // ui state
  const [storeName, setStoreName] = useState("");
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const isLoading =
    isMembershipLoading ||
    isResellerLoading ||
    isResellerRequestLoading ||
    createResellerMutation.isPending;
  const isButtonDisabled = disabledProp || isLoading;
  const isResellerRequested = resellerRequestData?.status === "already";
  const finalReasonDisabled = reasonDisabledProp || "";

  const handleButtonClick = async () => {
    if (!membershipInfo) {
      router.push("/membership");
    } else {
      setShowRegisterModal(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userUuid) {
      toast.error("User information not found. Please try again.");
      return;
    }

    try {
      await createResellerMutation.mutateAsync(
        {
          user_id: userUuid,
          name_reseller: storeName,
        },
        {
          onSuccess: (message) => {
            setSuccessMsg(
              message ||
                "Permintaan menjadi reseller berhasil dikirim! Admin akan mereview dan menghubungi Anda."
            );
            setShowSuccessModal(true);
          },
          onError: () => {
            toast.error("Gagal mengirim permintaan. Silakan coba lagi.");
          },
        }
      );
    } catch {
      toast.error("Gagal mengirim permintaan. Silakan coba lagi.");
    } finally {
      setShowRegisterModal(false);
      onSuccess?.();
    }
  };

  if (isLoading) {
    return (
      <Button
        disabled
        variant={"default_2"}
        className={cn(
          "px-6 py-3 font-medium rounded-full border transition text-base",
          className
        )}
      >
        Gabung sekarang
      </Button>
    );
  }

  if (isResellerRequested) {
    return (
      <Button
        variant={"default_2"}
        className={cn(
          // ukuran & layout sama
          "flex-1 flex-shrink-0 h-12 rounded-sm",
          // state normal: gelap agar kontras
          "border-gray-900 bg-gray-900 text-white",
          // state hover: putih + teks gelap biar kebaca
          "hover:bg-black hover:text-white",
          // transisi halus + ring fokus
          "transition-colors focus-visible:ring-gray-900/25",
          className
        )}
      >
        Request sedang diproses
      </Button>
    );
  }

  if (resellerData && Object.keys(resellerData).length > 0) {
    return (
      <Button
        onClick={() => router.push("/reseller/catalog")}
        // pakai outline biar radius & border match tombol sebelah
        variant="outline"
        className={cn(
          // ukuran & layout sama
          "flex-1 flex-shrink-0 h-12 rounded-sm",
          // state normal: gelap agar kontras
          "border-gray-900 bg-gray-900 text-white",
          // state hover: putih + teks gelap biar kebaca
          "hover:bg-black hover:text-white",
          // transisi halus + ring fokus
          "transition-colors focus-visible:ring-gray-900/25",
          className
        )}
      >
        Ayo lihat & share catalog-mu!
      </Button>
    );
  }

  return (
    <>
      <Button
        onClick={handleButtonClick}
        disabled={isButtonDisabled}
        variant="outline"
        className={cn(
          "flex-1 flex-shrink-0 h-12 rounded-sm",
          "hover:text-gray-900",
          "transition-colors focus-visible:ring-gray-900/25",
          className
        )}
      >
        {isButtonDisabled && finalReasonDisabled ? finalReasonDisabled : label}
      </Button>

      {/* Register Reseller Modal using shadcn/ui */}
      <Dialog open={showRegisterModal} onOpenChange={setShowRegisterModal}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Daftar Jadi Reseller Atria</DialogTitle>
            <DialogDescription>
              Buat nama toko resellermu untuk memulai.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="flex items-center gap-4">
                <Input
                  id="storeName"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Masukkan nama toko"
                  className="flex-1"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="submit"
                disabled={createResellerMutation.isPending}
                className="w-full bg-yellow-500 hover:bg-yellow-600 text-black"
              >
                {createResellerMutation.isPending
                  ? "Mengirim..."
                  : "Kirim Permintaan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Success Modal using shadcn/ui */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl">
              Permintaan Berhasil Dikirim!
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 text-center">
            <p className="text-sm text-gray-800 mb-2">{successMsg}</p>
            <p className="text-sm text-gray-600">
              Permintaan pendaftaran reseller kamu sudah diterima dan akan{" "}
              <b>di-review oleh admin</b>. Silakan tunggu konfirmasi
              selanjutnya.
            </p>
          </div>
          <DialogFooter>
            <Button
              onClick={() => setShowSuccessModal(false)}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-black"
            >
              Oke, mengerti!
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
