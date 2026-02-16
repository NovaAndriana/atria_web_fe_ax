import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { atriaApiClientServer } from "@/lib/api/atria-api-server";
import { getTranslations } from "next-intl/server";
import Image from "next/image";

type Store = {
  ms_id: number;
  ms_no: number;
  ms_distribution_group_code: string;
  ms_name: string;
  ms_address: string;
  ms_city: string;
  ms_post_code: string;
  ms_store_manager_id: string | null;
  ms_phone_no: string;
  ms_lat: number;
  ms_lng: number;
  ms_image_url: string;
  ms_created_at: string;
  ms_updated_at: string;
};

const getStores = async (): Promise<Store[]> => {
  const res = (await atriaApiClientServer.web.public
    .get("store/all")
    .json()) as any;
  return res.data;
};

const formatPhoneNumberForWhatsApp = (phone: string) => {
  let cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("0")) {
    cleaned = "62" + cleaned.substring(1);
  }
  return cleaned;
};

const getGoogleMapsUrl = (lat: number, lng: number) => {
  // Use the store's latitude and longitude for a precise destination.
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
};

export default async function ShowroomPage() {
  const tl = await getTranslations("Pages.otherPages.showroom");

  const storeData = await getStores();

  return (
    <div className="w-full flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-7xl py-16">
        <div className="flex flex-col items-center justify-center gap-2 relative">
          <h1 className="text-4xl font-semibold text-center text-black">
            {tl("title")}
          </h1>
          <p className="text-lg text-center text-black/50">{tl("subtitle")}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full mt-10">
          {storeData.map((store) => (
            <Card
              key={store.ms_id}
              className="overflow-hidden h-full flex flex-col gap-0 hover:ring-primary/10 ring-2 ring-transparent transition-all duration-200"
            >
              <CardHeader className="p-0">
                <div className="relative w-full aspect-square">
                  {store.ms_image_url ? (
                    <Image
                      src={store.ms_image_url}
                      alt={store.ms_name || ""}
                      layout="fill"
                      objectFit="cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <p className="text-sm text-muted-foreground font-semibold">
                        {store.ms_name}
                      </p>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-4 flex flex-col h-full">
                <p className="text-sm text-muted-foreground font-semibold">
                  {store.ms_city}
                </p>
                <CardTitle className="text-xl mt-1">{store.ms_name}</CardTitle>
                <CardDescription className="mt-2">
                  {store.ms_address}
                </CardDescription>
                <div className="mt-auto">
                  <a
                    href={`https://wa.me/${formatPhoneNumberForWhatsApp(
                      store.ms_phone_no
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 p-2 flex items-center gap-2 text-sm font-medium hover:bg-gray-50 rounded-lg transition-colors duration-200"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="currentColor"
                      className="bi bi-whatsapp fill-gray-950"
                      viewBox="0 0 16 16"
                    >
                      <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.916.81 2.049c.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943s-.182-.133-.38-.232" />
                    </svg>
                    <p>{store.ms_phone_no}</p>
                  </a>
                  <a
                    href={getGoogleMapsUrl(store.ms_lat, store.ms_lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 p-2 flex items-center gap-2 text-sm font-medium hover:bg-blue-50 rounded-lg transition-colors duration-200 text-blue-600"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="currentColor"
                      className="bi bi-geo-alt-fill"
                      viewBox="0 0 16 16"
                    >
                      <path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6" />
                    </svg>
                    <p>Get Directions</p>
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
