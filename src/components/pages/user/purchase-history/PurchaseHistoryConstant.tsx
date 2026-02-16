/* eslint-disable @next/next/no-img-element */
"use client";
import { PurchaseHistoryItem } from "@/lib/api/user/purchase-history/purchase-history-schema";
import { useTranslations } from "next-intl";
import { Copy, Calendar, Star } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/utils/currency";
import Image from "next/image";
import { WHATSAPP_NUMBER } from "@/config";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  confirmingPurchase,
  givePurchaseReview,
  refundingPurchase,
} from "@/lib/api/user/purchase-history/purchase-history-api";
import { useQueryClient } from "@tanstack/react-query";
import { PURCHASE_HISTORY_QUERY_KEY } from "@/lib/api/user/purchase-history/purchase-history-hooks";
import { generateCloudfrontUrl } from "@/utils/url";

// ==================== TYPES ====================
export type PaymentStatus =
  | "All"
  | "Packaging"
  | "Sending"
  | "Received"
  | "Confirmed"
  | "Installment"
  | "Refunded"
  | "Refund Cancel"
  | "Preorder"
  | "Rejected";

export interface PaymentCounts {
  all: number;
  packaging: number;
  sending: number;
  received: number;
  confirmed: number;
  installment: number;
  refunded: number;
  refundCancel: number;
  preorder: number;
  rejected: number;
}

export interface TimeLeft {
  hours: number;
  minutes: number;
  seconds: number;
}

const PaymentStatusBadge = ({ payment }: { payment: PurchaseHistoryItem }) => {
  const t = useTranslations();
  const status = PaymentUtils.getPaymentStatus(payment);

  console.log({ payment });

  // Filter out "All" since it's not a real payment status
  if (status === "All") return null;

  const variants = {
    Packaging: "secondary",
    Sending: "outline",
    Received: "default",
    Confirmed: "default",
    Installment: "outline",
    Refunded: "destructive",
    "Refund Cancel": "secondary",
    Preorder: "secondary",
    Rejected: "destructive",
  } as const;

  const labels = {
    Packaging: t("Pages.purchaseHistory.status.packaging"),
    Sending: t("Pages.purchaseHistory.status.sending"),
    Received: t("Pages.purchaseHistory.status.received"),
    Confirmed: t("Pages.purchaseHistory.status.confirmed"),
    Installment: t("Pages.purchaseHistory.status.installment"),
    Refunded: t("Pages.purchaseHistory.status.refunded"),
    "Refund Cancel": t("Pages.purchaseHistory.status.refundCancel"),
    Preorder: t("Pages.purchaseHistory.status.preorder"),
    Rejected: t("Pages.purchaseHistory.status.rejected"),
  };

  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
};

// Dialog Components
const CancelOrderDialog = ({
  payment,
  children,
}: {
  payment: PurchaseHistoryItem;
  children: React.ReactNode;
}) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error(
        t("Pages.purchaseHistory.dialogs.cancelOrder.reasonRequired")
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/orders/${payment.invoiceId}/cancel`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason: reason.trim() }),
      });

      if (response.ok) {
        toast.success(t("Pages.purchaseHistory.dialogs.cancelOrder.success"));
        setOpen(false);
        setReason("");
        queryClient.invalidateQueries({
          queryKey: [PURCHASE_HISTORY_QUERY_KEY],
        });
      } else {
        toast.error(t("Pages.purchaseHistory.dialogs.cancelOrder.error"));
      }
    } catch {
      toast.error(t("Pages.purchaseHistory.dialogs.cancelOrder.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {t("Pages.purchaseHistory.dialogs.cancelOrder.title")}
          </DialogTitle>
          <DialogDescription>
            {t("Pages.purchaseHistory.dialogs.cancelOrder.description", {
              orderId: payment.invoiceId,
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="reason">
              {t("Pages.purchaseHistory.dialogs.cancelOrder.reasonLabel")}
            </Label>
            <Textarea
              id="reason"
              placeholder={t(
                "Pages.purchaseHistory.dialogs.cancelOrder.reasonPlaceholder"
              )}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("Pages.purchaseHistory.dialogs.cancel")}
          </Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? t("Pages.purchaseHistory.dialogs.submitting")
              : t("Pages.purchaseHistory.dialogs.cancelOrder.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const ConfirmReceiptDialog = ({
  payment,
  children,
}: {
  payment: PurchaseHistoryItem;
  children: React.ReactNode;
}) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await confirmingPurchase(payment.id);
      if (response.success) {
        toast.success(
          t("Pages.purchaseHistory.dialogs.confirmReceipt.success")
        );
        setOpen(false);
        queryClient.invalidateQueries({
          queryKey: [PURCHASE_HISTORY_QUERY_KEY],
        });
      } else {
        toast.error(t("Pages.purchaseHistory.dialogs.confirmReceipt.error"));
      }
    } catch {
      toast.error(t("Pages.purchaseHistory.dialogs.confirmReceipt.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {t("Pages.purchaseHistory.dialogs.confirmReceipt.title")}
          </DialogTitle>
          <DialogDescription>
            {t("Pages.purchaseHistory.dialogs.confirmReceipt.description", {
              orderId: payment.invoiceId,
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-gray-600">
            {t("Pages.purchaseHistory.dialogs.confirmReceipt.warning")}
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("Pages.purchaseHistory.dialogs.cancel")}
          </Button>
          <Button
            variant="default_black"
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting
              ? t("Pages.purchaseHistory.dialogs.submitting")
              : t("Pages.purchaseHistory.dialogs.confirmReceipt.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const RequestRefundDialog = ({
  payment,
  children,
}: {
  payment: PurchaseHistoryItem;
  children: React.ReactNode;
}) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);

  // Enhanced video compression function with multiple strategies
  const compressVideo = async (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");

      video.onloadedmetadata = async () => {
        try {
          // Calculate compression strategy based on file size and video properties
          // const targetSize = 4.5 * 1024 * 1024; // 4.5MB target (leave 0.5MB buffer)
          // const compressionRatio = targetSize / file.size;

          // Determine compression settings based on input size
          let settings;
          if (file.size > 50 * 1024 * 1024) {
            // > 50MB
            settings = {
              videoBitsPerSecond: 200000, // 200kbps - aggressive compression
              width: Math.min(480, video.videoWidth * 0.3),
              height: Math.min(360, video.videoHeight * 0.3),
              frameRate: 5,
              mimeType: "video/webm;codecs=vp9",
            };
          } else if (file.size > 20 * 1024 * 1024) {
            // 20-50MB
            settings = {
              videoBitsPerSecond: 300000, // 300kbps
              width: Math.min(640, video.videoWidth * 0.5),
              height: Math.min(480, video.videoHeight * 0.5),
              frameRate: 8,
              mimeType: "video/webm;codecs=vp9",
            };
          } else if (file.size > 10 * 1024 * 1024) {
            // 10-20MB
            settings = {
              videoBitsPerSecond: 400000, // 400kbps
              width: Math.min(720, video.videoWidth * 0.7),
              height: Math.min(540, video.videoHeight * 0.7),
              frameRate: 10,
              mimeType: "video/webm;codecs=vp9",
            };
          } else {
            // < 10MB
            settings = {
              videoBitsPerSecond: 500000, // 500kbps
              width: Math.min(854, video.videoWidth * 0.8),
              height: Math.min(640, video.videoHeight * 0.8),
              frameRate: 12,
              mimeType: "video/webm;codecs=vp9",
            };
          }

          // Fallback to H.264 if VP9 is not supported
          if (!MediaRecorder.isTypeSupported(settings.mimeType)) {
            settings.mimeType = "video/webm;codecs=vp8";
            if (!MediaRecorder.isTypeSupported(settings.mimeType)) {
              settings.mimeType = "video/mp4;codecs=avc1.42E01E";
            }
          }

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");

          canvas.width = settings.width;
          canvas.height = settings.height;

          if (!ctx) {
            throw new Error("Could not get canvas context");
          }

          // Create video stream from canvas
          const stream = canvas.captureStream(settings.frameRate);
          const mediaRecorder = new MediaRecorder(stream, {
            mimeType: settings.mimeType,
            videoBitsPerSecond: settings.videoBitsPerSecond,
          });

          const chunks: BlobPart[] = [];
          // let startTime = 0;
          const maxDuration = 120; // Limit to 2 minutes for very long videos
          const actualDuration = Math.min(video.duration, maxDuration);

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              chunks.push(event.data);
            }
          };

          mediaRecorder.onstop = () => {
            const compressedBlob = new Blob(chunks, {
              type: settings.mimeType,
            });

            // If still too large, try one more aggressive pass
            if (compressedBlob.size > 5 * 1024 * 1024) {
              console.warn(
                `Compression result (${(
                  compressedBlob.size /
                  1024 /
                  1024
                ).toFixed(1)}MB) still large, but proceeding`
              );
            }

            const fileExtension = settings.mimeType.includes("mp4")
              ? ".mp4"
              : ".webm";
            const compressedFile = new File(
              [compressedBlob],
              file.name.replace(/\.[^/.]+$/, `_compressed${fileExtension}`),
              {
                type: settings.mimeType,
                lastModified: Date.now(),
              }
            );

            // console.log(
            //   `Compression: ${(file.size / 1024 / 1024).toFixed(1)}MB → ${(
            //     compressedFile.size /
            //     1024 /
            //     1024
            //   ).toFixed(1)}MB (${(
            //     100 -
            //     (compressedFile.size / file.size) * 100
            //   ).toFixed(1)}% reduction)`
            // );
            setCompressionProgress(100);
            resolve(compressedFile);
          };

          mediaRecorder.onerror = (event) => {
            console.error("MediaRecorder error:", event);
            reject(new Error("Video compression failed"));
          };

          // Start recording
          mediaRecorder.start(1000); // Collect data every second

          // Optimized frame rendering with progress tracking
          let currentTime = 0;
          const frameInterval = 1 / settings.frameRate;
          let frameCount = 0;
          const totalFrames = Math.ceil(actualDuration * settings.frameRate);

          const renderFrame = () => {
            if (currentTime >= actualDuration) {
              mediaRecorder.stop();
              return;
            }

            video.currentTime = currentTime;

            // Draw frame when video seeks to the right time
            const onSeeked = () => {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              frameCount++;

              // Update progress
              const progress = Math.min(95, (frameCount / totalFrames) * 100);
              setCompressionProgress(progress);

              currentTime += frameInterval;

              // Use setTimeout instead of requestAnimationFrame for better timing control
              setTimeout(renderFrame, 100); // Small delay between frames

              video.removeEventListener("seeked", onSeeked);
            };

            video.addEventListener("seeked", onSeeked);
          };

          // Start the rendering process
          renderFrame();
        } catch (error) {
          console.error("Compression setup failed:", error);
          reject(error);
        }
      };

      video.onerror = () => {
        reject(new Error("Failed to load video for compression"));
      };

      // Load the video
      video.src = URL.createObjectURL(file);
      video.load();
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validImages = files.filter((file) => file.type.startsWith("image/"));

    if (images.length + validImages.length > 4) {
      toast.error(
        t("Pages.purchaseHistory.dialogs.requestRefund.maxImagesError")
      );
      return;
    }

    setImages((prev) => [...prev, ...validImages].slice(0, 4));
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error(
        t("Pages.purchaseHistory.dialogs.requestRefund.invalidVideoError")
      );
      return;
    }

    // If file is already under 5MB, use it as is
    if (file.size <= 5 * 1024 * 1024) {
      setVideo(file);
      return;
    }

    // Compress video if it's too large
    setIsCompressing(true);
    setCompressionProgress(0);
    try {
      const compressedVideo = await compressVideo(file);

      if (compressedVideo.size <= 5 * 1024 * 1024) {
        setVideo(compressedVideo);
        toast.success(
          t("Pages.purchaseHistory.dialogs.requestRefund.videoCompressed")
        );
      } else {
        toast.error(
          t(
            "Pages.purchaseHistory.dialogs.requestRefund.compressionFailedError"
          )
        );
      }
    } catch (error) {
      console.error("Video compression failed:", error);
      toast.error(
        t("Pages.purchaseHistory.dialogs.requestRefund.compressionFailedError")
      );
    } finally {
      setIsCompressing(false);
      setCompressionProgress(0);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeVideo = () => {
    setVideo(null);
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error(
        t("Pages.purchaseHistory.dialogs.requestRefund.reasonRequired")
      );
      return;
    }

    if (images.length === 0 && !video) {
      toast.error(
        t("Pages.purchaseHistory.dialogs.requestRefund.evidenceRequired")
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await refundingPurchase(
        payment.id,
        images,
        video,
        reason
      );
      if (response.success) {
        toast.success(t("Pages.purchaseHistory.dialogs.requestRefund.success"));
        setOpen(false);
        setReason("");
        setImages([]);
        setVideo(null);
        queryClient.invalidateQueries({
          queryKey: [PURCHASE_HISTORY_QUERY_KEY],
        });
      } else {
        toast.error(t("Pages.purchaseHistory.dialogs.requestRefund.error"));
      }
    } catch {
      toast.error(t("Pages.purchaseHistory.dialogs.requestRefund.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {t("Pages.purchaseHistory.dialogs.requestRefund.title")}
          </DialogTitle>
          <DialogDescription>
            {t("Pages.purchaseHistory.dialogs.requestRefund.description", {
              orderId: payment.invoiceId,
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {/* Reason textarea */}
          <div className="grid gap-2">
            <Label htmlFor="refund-reason">
              {t("Pages.purchaseHistory.dialogs.requestRefund.reasonLabel")}
            </Label>
            <Textarea
              id="refund-reason"
              placeholder={t(
                "Pages.purchaseHistory.dialogs.requestRefund.reasonPlaceholder"
              )}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
            />
          </div>

          {/* Image upload */}
          <div className="grid gap-2">
            <Label>
              {t("Pages.purchaseHistory.dialogs.requestRefund.imagesLabel")}{" "}
              (0-4)
            </Label>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={images.length >= 4}
              className="cursor-pointer"
            />
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                {images.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-20 object-cover rounded border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                      onClick={() => removeImage(index)}
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Video upload */}
          <div className="grid gap-2">
            <Label>
              {t("Pages.purchaseHistory.dialogs.requestRefund.videoLabel")} (Max
              5MB)
            </Label>
            <Input
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              disabled={isCompressing}
              className="cursor-pointer"
            />
            {isCompressing && (
              <div className="space-y-2">
                <p className="text-sm text-blue-600">
                  {t(
                    "Pages.purchaseHistory.dialogs.requestRefund.compressingVideo"
                  )}{" "}
                  ({compressionProgress.toFixed(0)}%)
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${compressionProgress}%` }}
                  />
                </div>
              </div>
            )}
            {video && (
              <div className="relative">
                <div className="flex items-center justify-between p-3 border rounded bg-gray-50">
                  <div>
                    <p className="text-sm font-medium">{video.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(video.size)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={removeVideo}
                  >
                    {t("Pages.purchaseHistory.dialogs.requestRefund.remove")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("Pages.purchaseHistory.dialogs.cancel")}
          </Button>
          <Button
            variant="outline_red"
            onClick={handleSubmit}
            disabled={isSubmitting || isCompressing}
          >
            {isSubmitting
              ? t("Pages.purchaseHistory.dialogs.submitting")
              : t("Pages.purchaseHistory.dialogs.requestRefund.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const GiveReviewDialog = ({
  payment,
  children,
}: {
  payment: PurchaseHistoryItem;
  children: React.ReactNode;
}) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [review, setReview] = useState("");
  const [star, setStar] = useState(0);

  // Use the same video compression function as refund dialog
  const compressVideo = async (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");

      video.onloadedmetadata = async () => {
        try {
          // const targetSize = 4.5 * 1024 * 1024;
          let settings;
          if (file.size > 50 * 1024 * 1024) {
            settings = {
              videoBitsPerSecond: 200000,
              width: Math.min(480, video.videoWidth * 0.3),
              height: Math.min(360, video.videoHeight * 0.3),
              frameRate: 5,
              mimeType: "video/webm;codecs=vp9",
            };
          } else if (file.size > 20 * 1024 * 1024) {
            settings = {
              videoBitsPerSecond: 300000,
              width: Math.min(640, video.videoWidth * 0.5),
              height: Math.min(480, video.videoHeight * 0.5),
              frameRate: 8,
              mimeType: "video/webm;codecs=vp9",
            };
          } else if (file.size > 10 * 1024 * 1024) {
            settings = {
              videoBitsPerSecond: 400000,
              width: Math.min(720, video.videoWidth * 0.7),
              height: Math.min(540, video.videoHeight * 0.7),
              frameRate: 10,
              mimeType: "video/webm;codecs=vp9",
            };
          } else {
            settings = {
              videoBitsPerSecond: 500000,
              width: Math.min(854, video.videoWidth * 0.8),
              height: Math.min(640, video.videoHeight * 0.8),
              frameRate: 12,
              mimeType: "video/webm;codecs=vp9",
            };
          }

          if (!MediaRecorder.isTypeSupported(settings.mimeType)) {
            settings.mimeType = "video/webm;codecs=vp8";
            if (!MediaRecorder.isTypeSupported(settings.mimeType)) {
              settings.mimeType = "video/mp4;codecs=avc1.42E01E";
            }
          }

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          canvas.width = settings.width;
          canvas.height = settings.height;

          if (!ctx) {
            throw new Error("Could not get canvas context");
          }

          const stream = canvas.captureStream(settings.frameRate);
          const mediaRecorder = new MediaRecorder(stream, {
            mimeType: settings.mimeType,
            videoBitsPerSecond: settings.videoBitsPerSecond,
          });

          const chunks: BlobPart[] = [];
          const maxDuration = 120;
          const actualDuration = Math.min(video.duration, maxDuration);

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              chunks.push(event.data);
            }
          };

          mediaRecorder.onstop = () => {
            const compressedBlob = new Blob(chunks, {
              type: settings.mimeType,
            });
            const fileExtension = settings.mimeType.includes("mp4")
              ? ".mp4"
              : ".webm";
            const compressedFile = new File(
              [compressedBlob],
              file.name.replace(/\.[^/.]+$/, `_compressed${fileExtension}`),
              {
                type: settings.mimeType,
                lastModified: Date.now(),
              }
            );
            setCompressionProgress(100);
            resolve(compressedFile);
          };

          mediaRecorder.onerror = () => {
            reject(new Error("Video compression failed"));
          };

          mediaRecorder.start(1000);
          let currentTime = 0;
          const frameInterval = 1 / settings.frameRate;
          let frameCount = 0;
          const totalFrames = Math.ceil(actualDuration * settings.frameRate);

          const renderFrame = () => {
            if (currentTime >= actualDuration) {
              mediaRecorder.stop();
              return;
            }

            video.currentTime = currentTime;
            const onSeeked = () => {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              frameCount++;
              const progress = Math.min(95, (frameCount / totalFrames) * 100);
              setCompressionProgress(progress);
              currentTime += frameInterval;
              setTimeout(renderFrame, 100);
              video.removeEventListener("seeked", onSeeked);
            };
            video.addEventListener("seeked", onSeeked);
          };

          renderFrame();
        } catch (error) {
          reject(error);
        }
      };

      video.onerror = () => reject(new Error("Failed to load video"));
      video.src = URL.createObjectURL(file);
      video.load();
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validImages = files.filter((file) => file.type.startsWith("image/"));

    if (images.length + validImages.length > 4) {
      toast.error(t("Pages.purchaseHistory.dialogs.giveReview.maxImagesError"));
      return;
    }

    setImages((prev) => [...prev, ...validImages].slice(0, 4));
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast.error(
        t("Pages.purchaseHistory.dialogs.giveReview.invalidVideoError")
      );
      return;
    }

    if (file.size <= 5 * 1024 * 1024) {
      setVideo(file);
      return;
    }

    setIsCompressing(true);
    setCompressionProgress(0);
    try {
      const compressedVideo = await compressVideo(file);
      if (compressedVideo.size <= 5 * 1024 * 1024) {
        setVideo(compressedVideo);
        toast.success(
          t("Pages.purchaseHistory.dialogs.giveReview.videoCompressed")
        );
      } else {
        toast.error(
          t("Pages.purchaseHistory.dialogs.giveReview.compressionFailedError")
        );
      }
    } catch {
      toast.error(
        t("Pages.purchaseHistory.dialogs.giveReview.compressionFailedError")
      );
    } finally {
      setIsCompressing(false);
      setCompressionProgress(0);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const removeVideo = () => {
    setVideo(null);
  };

  const handleStarClick = (rating: number) => {
    setStar(rating);
  };

  const handleSubmit = async () => {
    if (star === 0) {
      toast.error(t("Pages.purchaseHistory.dialogs.giveReview.ratingRequired"));
      return;
    }

    if (!review.trim()) {
      toast.error(t("Pages.purchaseHistory.dialogs.giveReview.reviewRequired"));
      return;
    }

    if (images.length === 0 && !video) {
      toast.error(
        t("Pages.purchaseHistory.dialogs.giveReview.evidenceRequired")
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await givePurchaseReview(
        payment.id,
        images,
        video,
        review,
        star.toString()
      );

      if (response.success) {
        toast.success(t("Pages.purchaseHistory.dialogs.giveReview.success"));
        setOpen(false);
        setReview("");
        setStar(0);
        setImages([]);
        setVideo(null);
        queryClient.invalidateQueries({
          queryKey: [PURCHASE_HISTORY_QUERY_KEY],
        });
      } else {
        toast.error(t("Pages.purchaseHistory.dialogs.giveReview.error"));
      }
    } catch {
      toast.error(t("Pages.purchaseHistory.dialogs.giveReview.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {t("Pages.purchaseHistory.dialogs.giveReview.title")}
          </DialogTitle>
          <DialogDescription>
            {t("Pages.purchaseHistory.dialogs.giveReview.description", {
              orderId: payment.invoiceId,
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {/* Star Rating */}
          <div className="grid gap-2">
            <Label>
              {t("Pages.purchaseHistory.dialogs.giveReview.ratingLabel")}
            </Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => handleStarClick(rating)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-8 w-8 transition-colors ${
                      rating <= star
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300 hover:text-yellow-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            {star > 0 && (
              <p className="text-sm text-gray-600">
                {t("Pages.purchaseHistory.dialogs.giveReview.ratingText", {
                  rating: star,
                })}
              </p>
            )}
          </div>

          {/* Review textarea */}
          <div className="grid gap-2">
            <Label htmlFor="review-text">
              {t("Pages.purchaseHistory.dialogs.giveReview.reviewLabel")}
            </Label>
            <Textarea
              id="review-text"
              placeholder={t(
                "Pages.purchaseHistory.dialogs.giveReview.reviewPlaceholder"
              )}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              rows={4}
            />
          </div>

          {/* Image upload */}
          <div className="grid gap-2">
            <Label>
              {t("Pages.purchaseHistory.dialogs.giveReview.imagesLabel")} (0-4)
            </Label>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              disabled={images.length >= 4}
              className="cursor-pointer"
            />
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mt-2">
                {images.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-20 object-cover rounded border"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                      onClick={() => removeImage(index)}
                    >
                      ×
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Video upload */}
          <div className="grid gap-2">
            <Label>
              {t("Pages.purchaseHistory.dialogs.giveReview.videoLabel")} (Max
              5MB)
            </Label>
            <Input
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              disabled={isCompressing}
              className="cursor-pointer"
            />
            {isCompressing && (
              <div className="space-y-2">
                <p className="text-sm text-blue-600">
                  {t(
                    "Pages.purchaseHistory.dialogs.giveReview.compressingVideo"
                  )}{" "}
                  ({compressionProgress.toFixed(0)}%)
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${compressionProgress}%` }}
                  />
                </div>
              </div>
            )}
            {video && (
              <div className="relative">
                <div className="flex items-center justify-between p-3 border rounded bg-gray-50">
                  <div>
                    <p className="text-sm font-medium">{video.name}</p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(video.size)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={removeVideo}
                  >
                    {t("Pages.purchaseHistory.dialogs.giveReview.remove")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            {t("Pages.purchaseHistory.dialogs.cancel")}
          </Button>
          <Button
            variant="default_black"
            onClick={handleSubmit}
            disabled={isSubmitting || isCompressing}
          >
            {isSubmitting
              ? t("Pages.purchaseHistory.dialogs.submitting")
              : t("Pages.purchaseHistory.dialogs.giveReview.confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const RequestInstallmentDialog = ({
  payment,
  children,
}: {
  payment: PurchaseHistoryItem;
  children: React.ReactNode;
}) => {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFirstStepConfirm = () => {
    setStep(2);
  };

  const handleFinalSubmit = async () => {
    if (!selectedDate) {
      toast.error(
        t("Pages.purchaseHistory.dialogs.requestInstallment.dateRequired")
      );
      return;
    }

    setIsSubmitting(true);
    try {
      // TODO: Replace with actual API call
      const response = await fetch(
        `/api/orders/${payment.invoiceId}/request-installment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ preferredDate: selectedDate }),
        }
      );

      if (response.ok) {
        toast.success(
          t("Pages.purchaseHistory.dialogs.requestInstallment.success")
        );
        setOpen(false);
        setStep(1);
        setSelectedDate("");
        queryClient.invalidateQueries({
          queryKey: [PURCHASE_HISTORY_QUERY_KEY],
        });
      } else {
        toast.error(
          t("Pages.purchaseHistory.dialogs.requestInstallment.error")
        );
      }
    } catch {
      toast.error(t("Pages.purchaseHistory.dialogs.requestInstallment.error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    setStep(1);
    setSelectedDate("");
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setOpen(true);
    } else {
      handleClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        {step === 1 ? (
          <>
            <DialogHeader>
              <DialogTitle>
                {t("Pages.purchaseHistory.dialogs.requestInstallment.title")}
              </DialogTitle>
              <DialogDescription>
                {t(
                  "Pages.purchaseHistory.dialogs.requestInstallment.description",
                  { orderId: payment.invoiceId }
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-gray-600">
                {t(
                  "Pages.purchaseHistory.dialogs.requestInstallment.step1Info"
                )}
              </p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>
                {t("Pages.purchaseHistory.dialogs.cancel")}
              </Button>
              <Button variant="default_black" onClick={handleFirstStepConfirm}>
                {t("Pages.purchaseHistory.dialogs.requestInstallment.continue")}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>
                {t(
                  "Pages.purchaseHistory.dialogs.requestInstallment.selectDateTitle"
                )}
              </DialogTitle>
              <DialogDescription>
                {t(
                  "Pages.purchaseHistory.dialogs.requestInstallment.selectDateDescription"
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="installation-date">
                  {t(
                    "Pages.purchaseHistory.dialogs.requestInstallment.dateLabel"
                  )}
                </Label>
                <div className="relative">
                  <Input
                    id="installation-date"
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    className="pl-10"
                  />
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setStep(1)}>
                {t("Pages.purchaseHistory.dialogs.back")}
              </Button>
              <Button
                variant="default_black"
                onClick={handleFinalSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? t("Pages.purchaseHistory.dialogs.submitting")
                  : t(
                      "Pages.purchaseHistory.dialogs.requestInstallment.confirm"
                    )}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

const getOrderActionButtons = (
  payment: PurchaseHistoryItem,
  t: any
  // handleCopy: (text: string) => void
) => {
  const status = PaymentUtils.getPaymentStatus(payment);

  const whatsappButton = (
    <Button
      variant="blank"
      className="flex items-center gap-2 flex-1 h-11 bg-emerald-50 text-emerald-500 hover:bg-emerald-100"
      onClick={() => {
        const message = `Halo Atria, saya ingin bertanya tentang pesanan dengan ID: ${payment.invoiceId}`;
        window.open(
          `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
            message
          )}`,
          "_blank"
        );
      }}
    >
      <Image
        src={generateCloudfrontUrl("/web-assets/images/wa-logo-tiny.png")}
        alt="WhatsApp"
        width={20}
        height={20}
        className="object-contain border rounded-full"
      />
      {t("Pages.purchaseHistory.contactAdmin")}
    </Button>
  );

  const viewDetailsButton = (
    <Button
      variant="outline"
      className="flex-1 h-11"
      onClick={() => {
        window.open(
          `/user/order/detail?orderId=${payment.invoiceId}&type=2`,
          "_blank"
        );
      }}
    >
      {t("Pages.purchaseHistory.viewDetails")}
    </Button>
  );

  const buyAgainButton = (
    <Button
      variant="default_2"
      className="flex-1 h-11"
      onClick={() => {
        toast.info(t("Pages.purchaseHistory.buyAgainSoon"));
      }}
    >
      {t("Pages.purchaseHistory.buyAgain")}
    </Button>
  );

  const requestInstallmentButton = (
    <RequestInstallmentDialog payment={payment}>
      <Button variant="default_black" className="flex-1 h-11">
        {t("Pages.purchaseHistory.requestInstallment")}
      </Button>
    </RequestInstallmentDialog>
  );

  const cancelOrderButton = (
    <CancelOrderDialog payment={payment}>
      <Button variant="destructive" className="flex-1 h-11">
        {t("Pages.purchaseHistory.cancelOrder")}
      </Button>
    </CancelOrderDialog>
  );

  const reorderButton = (
    <Button
      variant="outline"
      className="flex-1 h-11"
      onClick={() => {
        toast.info(t("Pages.purchaseHistory.reorderSoon"));
      }}
    >
      {t("Pages.purchaseHistory.reorder")}
    </Button>
  );

  const confirmReceiptButton = (
    <ConfirmReceiptDialog payment={payment}>
      <Button variant="default_black" className="flex-1 h-11">
        {t("Pages.purchaseHistory.confirmReceipt")}
      </Button>
    </ConfirmReceiptDialog>
  );

  const requestRefundButton = (
    <RequestRefundDialog payment={payment}>
      <Button variant="outline_red" className="flex-1 h-11">
        {t("Pages.purchaseHistory.requestRefund")}
      </Button>
    </RequestRefundDialog>
  );

  const giveReviewButton = (
    <GiveReviewDialog payment={payment}>
      <Button variant="outline" className="flex-1 h-11">
        {t("Pages.purchaseHistory.giveReview")}
      </Button>
    </GiveReviewDialog>
  );

  switch (status) {
    case "Packaging":
      return {
        primaryButtons: [whatsappButton],
        secondaryButtons: [viewDetailsButton],
        layout: "flex-col gap-4",
      };

    case "Sending":
      return {
        primaryButtons: [whatsappButton],
        secondaryButtons: [viewDetailsButton],
        layout: "flex-col gap-4",
      };

    case "Received":
      return {
        primaryButtons: [confirmReceiptButton, whatsappButton],
        secondaryButtons: [viewDetailsButton, requestRefundButton],
        layout: "flex-col gap-4",
      };

    case "Confirmed":
      return {
        primaryButtons: [buyAgainButton, whatsappButton],
        secondaryButtons: [
          viewDetailsButton,
          giveReviewButton,
          requestInstallmentButton,
        ],
        layout: "flex-col gap-4",
      };

    case "Installment":
      return {
        primaryButtons: [whatsappButton],
        secondaryButtons: [viewDetailsButton],
        layout: "flex-col gap-4",
      };

    case "Refunded":
      return {
        primaryButtons: [reorderButton, whatsappButton],
        secondaryButtons: [viewDetailsButton],
        layout: "flex-col gap-4",
      };

    case "Refund Cancel":
      return {
        primaryButtons: [buyAgainButton, whatsappButton],
        secondaryButtons: [viewDetailsButton],
        layout: "flex-col gap-4",
      };

    case "Preorder":
      return {
        primaryButtons: [cancelOrderButton, whatsappButton],
        secondaryButtons: [viewDetailsButton],
        layout: "flex-col gap-4",
      };

    default:
      return {
        primaryButtons: [whatsappButton],
        secondaryButtons: [viewDetailsButton],
        layout: "flex-col gap-4",
      };
  }
};

const PaymentCard = ({ payment }: { payment: PurchaseHistoryItem }) => {
  const t = useTranslations();
  const [_, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(t("Pages.purchaseHistory.copied"));
    setTimeout(() => setCopied(false), 2000);
  };

  // const status = PaymentUtils.getPaymentStatus(payment);
  const buttonConfig = getOrderActionButtons(payment, t);

  return (
    <Card className="shadow-none border-gray-200">
      <CardHeader className="p-4 border-b border-gray-200">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Image
              src={
                payment.productList[0]?.imageUrl ||
                generateCloudfrontUrl("/web-assets/images/payments/qris.png")
              }
              alt="Order"
              width={40}
              height={40}
              className="object-contain rounded"
            />
            <div>
              <p className="font-semibold text-gray-800">{payment.storeName}</p>
              <p className="text-sm text-gray-500">
                {t("Pages.purchaseHistory.orderId")}: {payment.invoiceId}
              </p>
            </div>
          </div>
          <PaymentStatusBadge payment={payment} />
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <p className="text-sm text-gray-600">
              {t("Pages.purchaseHistory.totalAmount")}
            </p>
            <p className="text-lg md:text-2xl font-semibold text-gray-900">
              {formatRupiah(payment.totalPrice)}
            </p>
            <p className="text-sm text-gray-500">
              {payment.productList.length} {t("Pages.purchaseHistory.items")}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-600">
              {t("Pages.purchaseHistory.paymentId")}
            </p>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm md:text-lg tracking-wider p-2 bg-gray-100 rounded-sm">
                {payment.invoiceId}
              </span>
              <Button
                size="icon"
                variant="outline"
                onClick={() => handleCopy(payment.invoiceId)}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>

      <div
        className={`p-4 border-t border-gray-200 ${buttonConfig.layout} space-y-2`}
      >
        {/* Primary action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 w-full flex-wrap">
          {buttonConfig.primaryButtons.map((button, idx) => (
            <div key={idx} className="flex-1 flex">
              {button}
            </div>
          ))}
        </div>

        {/* Secondary action buttons */}
        {buttonConfig.secondaryButtons.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-4 w-full flex-wrap">
            {buttonConfig.secondaryButtons.map((button, idx) => (
              <div key={idx} className="flex-1 flex">
                {button}
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};

const FilterButtons = ({
  filter,
  setFilter,
  counts,
}: {
  filter: PaymentStatus;
  setFilter: (filter: PaymentStatus) => void;
  counts: PaymentCounts;
}) => {
  const t = useTranslations();
  const buttons = [
    {
      key: "All" as const,
      label: t("Pages.purchaseHistory.filters.all"),
      count: counts.all,
    },
    {
      key: "Packaging" as const,
      label: t("Pages.purchaseHistory.filters.packaging"),
      count: counts.packaging,
    },
    {
      key: "Sending" as const,
      label: t("Pages.purchaseHistory.filters.sending"),
      count: counts.sending,
    },
    {
      key: "Received" as const,
      label: t("Pages.purchaseHistory.filters.received"),
      count: counts.received,
    },
    {
      key: "Confirmed" as const,
      label: t("Pages.purchaseHistory.filters.confirmed"),
      count: counts.confirmed,
    },
    {
      key: "Installment" as const,
      label: t("Pages.purchaseHistory.filters.installment"),
      count: counts.installment,
    },
    {
      key: "Refunded" as const,
      label: t("Pages.purchaseHistory.filters.refunded"),
      count: counts.refunded,
    },
    {
      key: "Refund Cancel" as const,
      label: t("Pages.purchaseHistory.filters.refundCancel"),
      count: counts.refundCancel,
    },
    {
      key: "Preorder" as const,
      label: t("Pages.purchaseHistory.filters.preorder"),
      count: counts.preorder,
    },
    {
      key: "Rejected" as const,
      label: t("Pages.purchaseHistory.filters.rejected"),
      count: counts.rejected,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 2xl:grid-cols-5 items-center gap-2 w-full sm:w-auto">
      {buttons.map(({ key, label, count }) => (
        <Button
          key={key}
          variant={filter === key ? "default_black" : "outline"}
          onClick={() => setFilter(key)}
          className="flex-1 sm:flex-initial text-xs md:text-sm"
        >
          {label} ({count})
        </Button>
      ))}
    </div>
  );
};

// ==================== UTILITY FUNCTIONS ====================
const PaymentUtils = {
  isPackaging: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "NEED_TO_BE_SENT";
  },
  isSending: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "SENDING";
  },
  isRejected: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "REJECTED";
  },
  isReceived: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "RECEIVED";
  },
  isConfirmed: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "CONFIRMED";
  },
  isInstallment: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "INSTALLMENT";
  },
  isRefunded: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "REFUNDED";
  },
  isRefundCancel: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "REFUND_CANCELLED";
  },
  isPickupOrder: (payment: PurchaseHistoryItem): boolean => {
    return payment.shippingStatus === "PICKUP_ORDER";
  },
  isPreorder: (payment: PurchaseHistoryItem): boolean => {
    return payment.orderType === "PRE_ORDER";
  },

  getPaymentStatus: (payment: PurchaseHistoryItem): PaymentStatus => {
    if (PaymentUtils.isPreorder(payment)) return "Preorder";
    if (PaymentUtils.isPackaging(payment)) return "Packaging";
    if (PaymentUtils.isSending(payment)) return "Sending";
    if (PaymentUtils.isReceived(payment)) return "Received";
    if (PaymentUtils.isConfirmed(payment)) return "Confirmed";
    if (PaymentUtils.isInstallment(payment)) return "Installment";
    if (PaymentUtils.isRefunded(payment)) return "Refunded";
    if (PaymentUtils.isRefundCancel(payment)) return "Refund Cancel";
    if (PaymentUtils.isRejected(payment)) return "Rejected";
    return "Packaging"; // default fallback
  },

  calculateTimeLeft: (expiryDate: string): TimeLeft => {
    const difference = +new Date(expiryDate) - +new Date();

    if (difference <= 0) {
      return { hours: 0, minutes: 0, seconds: 0 };
    }

    return {
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    };
  },

  searchInPayment: (
    payment: PurchaseHistoryItem,
    searchQuery: string
  ): boolean => {
    const searchLower = searchQuery.toLowerCase().trim();
    if (!searchLower) return true;

    // Helper function to safely check if a value contains the search term
    const contains = (value: any): boolean => {
      if (value === null || value === undefined) return false;
      return value.toString().toLowerCase().includes(searchLower);
    };

    return (
      // Payment identifiers
      contains(payment.id) ||
      contains(payment.invoiceId) ||
      // Store and shipping info
      contains(payment.storeName) ||
      contains(payment.shipperName) ||
      // Receiver information
      contains(payment.receiverInfo?.name) ||
      contains(payment.receiverInfo?.phone) ||
      // Product information
      payment.productList?.some((product) => contains(product.name)) ||
      // Total amount
      contains(payment.totalPrice) ||
      // Status
      contains(PaymentUtils.getPaymentStatus(payment))
    );
  },

  filterByStatus: (
    payments: PurchaseHistoryItem[],
    status: PaymentStatus
  ): PurchaseHistoryItem[] => {
    if (status === "All") return payments;

    return payments.filter(
      (payment) => PaymentUtils.getPaymentStatus(payment) === status
    );
  },

  calculateCounts: (payments: PurchaseHistoryItem[]): PaymentCounts => {
    return payments.reduce(
      (counts, payment) => {
        counts.all++;

        const status = PaymentUtils.getPaymentStatus(payment);
        switch (status) {
          case "Packaging":
            counts.packaging++;
            break;
          case "Sending":
            counts.sending++;
            break;
          case "Received":
            counts.received++;
            break;
          case "Confirmed":
            counts.confirmed++;
            break;
          case "Installment":
            counts.installment++;
            break;
          case "Refunded":
            counts.refunded++;
            break;
          case "Refund Cancel":
            counts.refundCancel++;
            break;
          case "Preorder":
            counts.preorder++;
            break;
          case "Rejected":
            counts.rejected++;
            break;
        }

        return counts;
      },
      {
        all: 0,
        packaging: 0,
        sending: 0,
        received: 0,
        confirmed: 0,
        installment: 0,
        refunded: 0,
        refundCancel: 0,
        preorder: 0,
        rejected: 0,
      }
    );
  },

  getSearchableFields: (t: any): string[] => {
    return [
      t("Pages.purchaseHistory.searchFields.orderId"),
      t("Pages.purchaseHistory.searchFields.invoiceId"),
      t("Pages.purchaseHistory.searchFields.storeName"),
      t("Pages.purchaseHistory.searchFields.productName"),
      t("Pages.purchaseHistory.searchFields.totalAmount"),
      t("Pages.purchaseHistory.searchFields.status"),
    ];
  },
};

export { PaymentUtils, PaymentCard, FilterButtons, PaymentStatusBadge };
