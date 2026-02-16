import Link from "next/link";
import { cn } from "@/lib/utils";
import { getTranslations } from "next-intl/server";

export default async function FeaturesSection({
  featuresInitial,
}: {
  featuresInitial: {
    mpd_type: string;
    mpd_name: string;
    mpd_description: string;
  }[];
}) {
  const tl = await getTranslations();

  const features = featuresInitial;

  return (
    <div className="w-full flex flex-col items-start">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2 md:mb-6 text-center lg:text-left px-4 md:px-0">
        {tl("Pages.home.sections.features.title")}
      </h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-6 w-full mt-4">
        {features?.map((feature, index) => (
          <Link
            key={index}
            href={`/features/${feature.mpd_type}`}
            className={cn(
              "bg-white border border-gray-200 p-4 md:p-6 rounded-lg shadow-sm hover:shadow-md hover:border-gray-300 flex items-center justify-center transition-all duration-300 cursor-pointer text-center"
            )}
          >
            <h3 className="font-semibold text-sm md:text-base text-gray-900">
              {feature.mpd_name}
            </h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
