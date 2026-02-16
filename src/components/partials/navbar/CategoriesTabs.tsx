import Link from "next/link";
import { Button } from "@/components/ui/button";
import { generateCategoryLink } from "@/utils/url";
import { TNaviCategory } from "@/lib/api/category/category-schema";
import { useRef, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useTranslations } from "next-intl";
import { LucideHome, LucideUsers, ChevronRight } from "lucide-react";

export default function CategoriesTabs({
  categories,
}: {
  categories: TNaviCategory[];
}) {
  const t = useTranslations("Navbar.categoryTabs.contents");

  const categoryTranslations: Record<string, string> = {
    LIVING: "Ruang Tamu",
    BEDROOM: "Kamar Tidur",
    DINING: "Ruang Makan",
    KIDS: "Ruang Anak",
    KITCHEN: "Ruang Dapur",
    OFFICE: "Ruang Kerja",
    COMMERCIAL: "Ruang Umum",
    ACCESSORIES: "Aksesoris",
    MATTRESS: "Kasur",
    ELECTRONIC: "Elektronik & Gadget",
  };

  const furnitureCategories = categories.filter((c) =>
    [
      "LIVING",
      "BEDROOM",
      "DINING",
      "KIDS",
      "KITCHEN",
      "OFFICE",
      "COMMERCIAL",
    ].includes(c.mc_navi_name.toUpperCase())
  );

  const accessoriesParent = categories.find((c) =>
    c.mc_navi_name?.toUpperCase().includes("ACCESSORIES")
  );

  const mattressParent = categories.find((c) =>
    c.mc_navi_name?.toUpperCase().includes("MATTRESS")
  );

  const electronicParent = categories.find((c) =>
    c.mc_navi_name?.toUpperCase().includes("ELECTRONIC")
  );

  const groups = [
    { title: "Furniture", children: furnitureCategories },
    {
      title: "Aksesoris",
      parent: accessoriesParent,
      children: accessoriesParent?.mst_category_children ?? [],
    },
    {
      title: "Kasur",
      parent: mattressParent,
      children: mattressParent?.mst_category_children ?? [],
    },
    {
      title: "Elektronik & Gadget",
      parent: electronicParent,
      children: electronicParent?.mst_category_children ?? [],
    },
  ];

  return (
    <div className="justify-center flex-col items-center relative hidden lg:flex">
      <div className="flex justify-start items-center text-sm relative font-medium">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 hover:text-gray-950/80 text-gray-950"
          >
            <LucideHome className="size-4.5" />
            <p>{t("home")}</p>
          </Link>

          {groups.map((group, idx) => {
            // furniture always dropdown
            if (group.title === "Furniture") {
              return (
                <GroupMenu
                  key={idx}
                  title={group.title}
                  items={group.children}
                  translations={categoryTranslations}
                  isSubGroup={false}
                />
              );
            }

            // for accessories and mattress
            if (group.children && group.children.length > 0 && group.parent) {
              return (
                <GroupMenu
                  key={idx}
                  title={group.title}
                  items={group.children}
                  translations={categoryTranslations}
                  isSubGroup={true}
                  parentLink={generateCategoryLink({ name: group.parent.mc_key_name })}
                />
              );
            }

            // no children -> direct link
            if (group.parent) {
              return (
                <Link
                  key={idx}
                  href={generateCategoryLink({ name: group.parent.mc_key_name })}
                  className="px-0 h-auto py-0 text-sm text-gray-950 hover:text-gray-950/80 transition-colors cursor-pointer"
                >
                  {categoryTranslations[group.parent.mc_navi_name.toUpperCase()] ??
                    group.parent.mc_navi_name}
                </Link>
              );
            }

            return null;
          })}

          <Link
            href="/reseller"
            className="flex items-center gap-2 hover:text-gray-950/80 text-gray-950"
          >
            <p>Affiliate</p>
            <LucideUsers className="size-4.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function GroupMenu({
  title,
  items,
  translations,
  isSubGroup = false,
  parentLink,
}: {
  title: string;
  items: TNaviCategory[] | any[];
  translations: Record<string, string>;
  isSubGroup?: boolean;
  parentLink?: string;
}) {
  const [isOpen, setOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout[]>([]);

  const handleOpenChange = (open: boolean) => {
    if (timerRef.current) timerRef.current.forEach(clearTimeout);
    if (open) setOpen(true);
    else timerRef.current.push(setTimeout(() => setOpen(false), 150));
  };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Link
          href={parentLink ?? "#"}
          className="px-0 h-auto py-0 text-sm text-gray-950 hover:text-gray-950/80 transition-colors cursor-pointer"
          onMouseEnter={() => handleOpenChange(true)}
          onMouseLeave={() => handleOpenChange(false)}
        >
          {title}
        </Link>
      </PopoverTrigger>

      <PopoverContent
        className="min-w-[220px] p-0 bg-white border shadow-lg"
        align="start"
        sideOffset={5}
        onMouseEnter={() => handleOpenChange(true)}
        onMouseLeave={() => handleOpenChange(false)}
      >
        <ScrollArea className="h-96">
          <div className="space-y-1">
            {items.map((division: any, idx) =>
              isSubGroup ? (
                <Link
                  key={idx}
                  href={generateCategoryLink({ name: division.mcc_key_name })}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
                >
                  {division.mcc_navi_name}
                </Link>
              ) : (
                <CategoryItem
                  key={idx}
                  division={division}
                  translations={translations}
                />
              )
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

function CategoryItem({
  division,
  translations,
}: {
  division: TNaviCategory;
  translations: Record<string, string>;
}) {
  const [isOpen, setOpen] = useState(false);
  const handleOpenChange = (open: boolean) => setOpen(open);

  const name =
    translations[division.mc_navi_name?.toUpperCase()] ?? division.mc_navi_name;

  const hasChildren =
    division.mst_category_children &&
    division.mst_category_children.length > 0;

  // ✅ jika tidak ada anak -> langsung link
  if (!hasChildren) {
    return (
      <Link
        href={generateCategoryLink({ name: division.mc_key_name })}
        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
      >
        {name}
      </Link>
    );
  }

  // ✅ kalau ada anak -> tetap punya link + dropdown
  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <div
          className="flex justify-between items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer group"
          onMouseEnter={() => handleOpenChange(true)}
          onMouseLeave={() => handleOpenChange(false)}
        >
          {/* 🔗 Parent link bisa diklik */}
          <Link
            href={generateCategoryLink({ name: division.mc_key_name })}
            className="flex-1 hover:text-gray-900 transition-colors"
            onClick={(e) => e.stopPropagation()} // supaya gak bentrok hover
          >
            {name}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-700" />
        </div>
      </PopoverTrigger>

      <PopoverContent
        className="min-w-[200px] p-0 bg-white border shadow-lg"
        align="start"
        side="right"
        sideOffset={5}
        onMouseEnter={() => handleOpenChange(true)}
        onMouseLeave={() => handleOpenChange(false)}
      >
        <div className="space-y-1">
          {division.mst_category_children.map((child, idx) => (
            <Link
              key={idx}
              href={generateCategoryLink({ name: child.mcc_key_name })}
              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
            >
              {child.mcc_navi_name}
            </Link>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
