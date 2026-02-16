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
import { LucideHome, LucideUsers } from "lucide-react";

export default function CategoriesTabs({
  categories,
}: {
  categories: TNaviCategory[];
}) {
  const t = useTranslations("Navbar.categoryTabs.contents");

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

        {categories?.map((division, idx) => (
          <CategoriesItem
            key={`${division.mc_navi_name}-${idx}`}
            division={division}
          />
        ))}

        {/* Tambahan Affiliate */}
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

function CategoriesItem({ division }: { division: TNaviCategory }) {
  const t = useTranslations("Navbar.categoryTabs.contents");

  const [isOpen, setOpen] = useState(false);
  const timerRef = useRef<NodeJS.Timeout[]>([]);
  const [isHoverDisabled, setHoverDisabled] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const handleOpenChange = (open: boolean) => {
    if (isHoverDisabled) return;
    if (timerRef.current) {
      timerRef.current.forEach((timer) => clearTimeout(timer));
    }
    if (open) {
      setOpen(true);
    } else {
      timerRef.current.push(
        setTimeout(() => {
          setOpen(false);
        }, 100)
      );
    }
  };

  const handleCategoriesItemClick = () => {
    setHoverDisabled(true);
    setOpen(false);
    timerRef.current.push(
      setTimeout(() => {
        setHoverDisabled(false);
      }, 0)
    );
  };

  const handleMouseLeave = () => {
    handleOpenChange(false);
    if (isHoverDisabled) {
      setHoverDisabled(false);
    }
  };

  if (
    division.mst_category_children &&
    division.mst_category_children.length === 0
  ) {
    return (
      <Button
        variant="blank"
        className="px-0 h-auto py-0 text-sm text-gray-950 hover:text-gray-950/80 transition-colors cursor-pointer"
        onClick={handleCategoriesItemClick}
        onMouseEnter={() => handleOpenChange(true)}
        onMouseLeave={handleMouseLeave}
      >
        <Link
          href={generateCategoryLink({
            name: division.mc_key_name,
          })}
        >
          {t(division.mc_key_name as any)}
        </Link>
      </Button>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="blank"
          className="px-0 h-auto py-0 text-sm text-gray-950 hover:text-gray-950/80 transition-colors cursor-pointer"
          onClick={handleCategoriesItemClick}
          onMouseEnter={() => handleOpenChange(true)}
          onMouseLeave={handleMouseLeave}
        >
          <Link
            href={generateCategoryLink({
              name: division.mc_key_name,
            })}
          >
            {t(division.mc_key_name as any)}
          </Link>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="min-w-[200px] p-0 bg-transparent border-none"
        align="start"
        alignOffset={0}
        sideOffset={5}
        onMouseEnter={() => {
          if (isLeaving) return;
          handleOpenChange(true);
        }}
        onMouseLeave={() => {
          setIsLeaving(true);
          handleOpenChange(false);
        }}
        onAnimationEnd={() => {
          if (isLeaving) {
            setIsLeaving(false);
          }
        }}
      >
        <ScrollArea className="bg-white rounded-sm border shadow-lg overflow-hidden h-80">
          <div className="space-y-1">
            {division.mst_category_children.map((category, idx) => (
              <Link
                key={`${category.mcc_key_name}-${idx}`}
                href={generateCategoryLink({
                  name: category.mcc_key_name,
                })}
                onClick={handleCategoriesItemClick}
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
              >
                {category.mcc_navi_name}
              </Link>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
