"use client";

import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollText } from "lucide-react";

type PrivacyModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAgree: () => void;
};

export function PrivacyModal({ isOpen, onClose, onAgree }: PrivacyModalProps) {
  const [isAgreed, setIsAgreed] = useState(false);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleScroll = () => {
    if (contentRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = contentRef.current;
      const progress = (scrollTop / (scrollHeight - clientHeight)) * 100;
      setScrollProgress(Math.min(progress, 100));

      const isAtBottom = scrollHeight - scrollTop - clientHeight < 1;
      if (isAtBottom && !hasScrolledToBottom) {
        setHasScrolledToBottom(true);
      }
    }
  };

  useEffect(() => {
    if (isOpen) {
      setIsAgreed(false);
      setHasScrolledToBottom(false);
      setScrollProgress(0);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-2xl p-0 rounded-sm shadow-lg bg-white overflow-hidden gap-0">
        {/* Clean Header */}
        <DialogHeader className="border-b border-gray-100 p-6 pb-4">
          <div className="flex items-center gap-3">
            <div>
              <DialogTitle className="text-xl font-semibold text-gray-900">
                Kebijakan Privasi & Persyaratan Layanan
              </DialogTitle>
              <p className="text-sm text-gray-600 mt-1">
                Melindungi data pribadi Anda adalah prioritas utama kami
              </p>
            </div>
          </div>

          {/* Clean Progress Bar */}
          <div className="mt-4 h-1 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gray-900 transition-all duration-300 ease-out rounded-full"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        </DialogHeader>

        {/* Clean Content Area */}
        <div className="relative">
          <div
            ref={contentRef}
            onScroll={handleScroll}
            className="px-6 max-h-[60vh] overflow-y-auto"
          >
            {/* Scroll indicator */}
            {!hasScrolledToBottom && (
              <div className="h-12 bg-white/90 backdrop-blur-sm pointer-events-none z-10 flex items-end justify-center pb-2">
                <div className="flex items-center gap-2 text-sunshine-600 text-xs font-medium">
                  <ScrollText className="h-3 w-3" />
                  <span>Gulir ke bawah untuk melanjutkan</span>
                </div>
              </div>
            )}

            {/* Minimalist Content */}
            <div className="space-y-6">
              {/* Header Info */}
              <div className="bg-sunshine-50 rounded-sm p-4 border border-sunshine-100">
                <p className="text-sm text-sunshine-800 font-medium mb-2">
                  Terakhir diperbarui: 27 September 2024
                </p>
                <p className="text-sm text-gray-700">
                  Kami menghargai privasi Anda dan berkomitmen untuk melindungi
                  data pribadi konsumen kami. Kebijakan privasi ini menjelaskan
                  bagaimana kami mengumpulkan, menggunakan, menyimpan,
                  melindungi, dan mengelola informasi pribadi Anda.
                </p>
              </div>

              {/* Section 1 */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                  1. Ruang Lingkup
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Kebijakan ini berlaku untuk semua data pribadi yang
                  dikumpulkan dari konsumen saat melakukan transaksi jual beli
                  barang dengan kami melalui platform e-commerce kami.
                </p>
              </div>

              {/* Section 2 */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                  2. Informasi yang Kami Kumpulkan
                </h2>
                <div className="space-y-3">
                  <div className="flex gap-3 p-3 bg-gray-50 rounded-sm">
                    <div className="w-1.5 h-1.5 bg-gray-900 rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Data Identitas
                      </p>
                      <p className="text-sm text-gray-600">
                        Nama lengkap dan alamat pengiriman untuk keperluan
                        pengiriman produk.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 bg-gray-50 rounded-sm">
                    <div className="w-1.5 h-1.5 bg-gray-900 rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Data Kontak
                      </p>
                      <p className="text-sm text-gray-600">
                        Alamat email, nomor telepon & WhatsApp untuk komunikasi
                        terkait pesanan.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 bg-gray-50 rounded-sm">
                    <div className="w-1.5 h-1.5 bg-gray-900 rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Data Pembayaran
                      </p>
                      <p className="text-sm text-gray-600">
                        Informasi rekening bank, kartu kredit/debit untuk proses
                        pembayaran yang aman.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-3 p-3 bg-gray-50 rounded-sm">
                    <div className="w-1.5 h-1.5 bg-gray-900 rounded-full mt-2 flex-shrink-0"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Data Transaksi
                      </p>
                      <p className="text-sm text-gray-600">
                        Detail barang yang dibeli, riwayat pembelian, dan
                        preferensi belanja.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3 */}
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                  3. Cara Pengumpulan Data
                </h2>
                <p className="text-sm text-gray-700 leading-relaxed">
                  Data dikumpulkan melalui berbagai saluran termasuk transaksi
                  online melalui website dan aplikasi mobile, pembelian di toko
                  fisik, pengisian formulir registrasi, interaksi dengan tim
                  layanan pelanggan, serta penggunaan cookies dan teknologi
                  pelacakan untuk meningkatkan pengalaman berbelanja Anda.
                </p>
              </div>

              {/* Contact Section */}
              <div className="space-y-3 pb-5">
                <h2 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                  7. Hubungi Kami
                </h2>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-medium text-gray-900">
                      Nama Perusahaan:
                    </span>
                    <span className="text-gray-700">
                      PT Catur Sentosa Berhasil
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <span className="font-medium text-gray-900">Email:</span>
                    <span className="text-gray-700">info@atria.co.id</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Footer */}
        <DialogFooter className="bg-gray-50 border-t border-gray-100 p-6">
          <div className="w-full flex flex-col sm:flex-row sm:justify-between items-center gap-4">
            <div
              className={`flex items-center gap-3 transition-all duration-300 ${
                hasScrolledToBottom ? "opacity-100" : "opacity-40"
              }`}
            >
              <Checkbox
                id="agree-checkbox"
                checked={isAgreed}
                onCheckedChange={(checked) => setIsAgreed(checked as boolean)}
                disabled={!hasScrolledToBottom}
                className="data-[state=checked]:bg-sunshine-500 data-[state=checked]:border-sunshine-500 data-[state=checked]:text-gray-900"
              />
              <label
                htmlFor="agree-checkbox"
                className={`text-[10px] font-medium cursor-pointer transition-colors ${
                  hasScrolledToBottom ? "text-gray-900" : "text-gray-400"
                }`}
              >
                Saya telah membaca dan menyetujui Kebijakan <br /> Privasi &
                Persyaratan Layanan.
              </label>
            </div>

            <Button
              variant="default_2"
              type="button"
              onClick={onAgree}
              disabled={!isAgreed}
              className="px-6 py-2 w-auto rounded-sm font-medium text-sm"
            >
              Setuju & Lanjutkan Pendaftaran
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
