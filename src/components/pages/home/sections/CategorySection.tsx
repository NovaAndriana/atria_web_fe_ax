import { TCategory } from "@/lib/api/category/category-schema";
import Link from "next/link";
import Image from "next/image";
import { generateCategoryLink } from "@/utils/url";
import { getTranslations } from "next-intl/server";

export default async function CategorySection({
  categoriesTabInitial,
}: {
  categoriesTabInitial: TCategory[];
}) {
  const tl = await getTranslations();
  const tContents = await getTranslations("Navbar.categoryTabs.contents");

  return (
    <div className="w-full flex flex-col items-start">
      <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-2 md:mb-6 text-center lg:text-left px-4 md:px-0">
        {tl("Pages.home.sections.categories.title")}
      </h2>

      <div className="w-full flex md:flex-wrap overflow-x-auto md:overflow-x-visible md:gap-4 justify-start md:justify-center lg:justify-between whitespace-nowrap md:whitespace-normal pb-4 md:pb-0">
        {categoriesTabInitial.map((category, idx) => (
          <Link
            href={generateCategoryLink({
              name: category.mc_key_name,
            })}
            key={idx}
            className="flex flex-col items-center p-3 rounded-sm hover:bg-gray-50 transition-colors duration-200 w-20 sm:w-24 flex-shrink-0 md:flex-shrink"
          >
            <div className="relative size-10 sm:size-16 p-2 mb-2 overflow-hidden rounded-sm bg-gray-100">
              <Image
                src={category.mc_image_url}
                alt={category.mc_name}
                height={64}
                width={64}
                className="object-contain size-full"
              />
            </div>

            <h3 className="text-[10px] md:text-xs font-medium text-gray-700 text-center leading-tight">
              {tContents(category.mc_key_name as any)}
            </h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
