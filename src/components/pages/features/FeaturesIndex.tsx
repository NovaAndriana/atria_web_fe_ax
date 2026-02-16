"use client";

import Image from "next/image";

type Feature = {
  mpd_banner_image_url: string | null;
  mpd_banner_uuid: string | null;
  mpd_cover_image_url: string | null;
  mpd_created_by: string;
  mpd_created_date: string;
  mpd_description: string;
  mpd_detail_type: string | null;
  mpd_execution_date: string | null;
  mpd_id: number;
  mpd_mobile_image_url: string | null;
  mpd_name: string;
  mpd_page_link: string | null;
  mpd_product_uuid: string | null;
  mpd_search_value: string | null;
  mpd_seq: number;
  mpd_sessions_uuid: string | null;
  mpd_status_type: string;
  mpd_store_uuid: string;
  mpd_type: string;
  mpd_updated_by: string | null;
  mpd_updated_date: string | null;
  mpd_uuid: string;
};

export default function FeaturesIndex({ features }: { features: Feature[] }) {
  return (
    <div className="w-full flex flex-col items-center px-4 md:px-12 py-20">
      <div className="max-w-7xl w-full flex flex-col gap-8">
        {features.map((el) => (
          <section key={el.mpd_uuid} id="WIN_PRIZE" className="w-full">
            {el.mpd_name && (
              <div className="w-full bg-sunshine py-2 md:py-4 flex justify-center">
                <h1 className="font-semibold md:text-3xl text-center">
                  {el.mpd_name}
                </h1>
              </div>
            )}

            {el.mpd_banner_image_url && (
              <div
                key={el.mpd_uuid}
                className="relative w-full max-h-[500px] mb-4"
              >
                <Image
                  src={el.mpd_banner_image_url}
                  alt={el.mpd_name}
                  width={1440}
                  height={600}
                  className={`object-cover w-full max-h-[500px] transition-opacity duration-300`}
                />
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
