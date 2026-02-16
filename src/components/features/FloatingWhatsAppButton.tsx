import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { WHATSAPP_NUMBER } from "@/config";
import { generateCloudfrontUrl } from "@/utils/url";

export default function FloatingWhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        "Halo Atria, saya ingin bertanya tentang seputar produk yang saya ingin beli"
      )}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 group"
    >
      <div className="relative flex flex-col items-center gap-1">
        <div className="size-12 rounded-full overflow-hidden shadow-lg hover:shadow-xl transition-shadow">
          <Image
            src={generateCloudfrontUrl("/web-assets/images/wa-logo-tiny.png")}
            alt="WhatsApp"
            width={48}
            height={48}
            className="w-full h-full object-cover"
          />
        </div>
        <Badge className="bg-primary text-white text-[10px] z-10 rounded">
          Hubungi Kami
        </Badge>
      </div>
    </a>
  );
}
