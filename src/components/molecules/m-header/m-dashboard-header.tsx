import { MenuIcon } from "lucide-react";
import { Link } from "react-router";

import { MSelectLanguage } from "../m-select-language";

import { AButton } from "@/components/atoms/a-button";
import { ALogo } from "@/components/atoms/a-logo";
import { ANavbarUser } from "@/components/atoms/a-navbar";
import { useSidebar } from "@/components/ui/sidebar";
import { ROUTES, serializeUrl } from "@/lib/configs";
import { cn } from "@/lib/utils";

interface Props {
  canViewSidebar?: boolean;
}
export function MDashboardHeader({ canViewSidebar }: Props) {
  const { toggleSidebar, isMobile } = useSidebar();

  return (
    <header className="bg-background/40 sticky top-0 z-50 flex h-(--header-height) shrink-0 items-center gap-2 border-b backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) md:rounded-tl-xl md:rounded-tr-xl">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2">
        <div className={cn("flex items-center gap-1", "px-1 lg:px-7")}>
          {canViewSidebar && isMobile && (
            <AButton variant="ghost" size="icon" className="" onClick={toggleSidebar}>
              <MenuIcon className="size-5" />
            </AButton>
          )}
          <ALogo size="sm" className="max-sm:hidden" />
        </div>
        <Link
          to={serializeUrl(ROUTES.DASHBOARD.UTILITY.DEVICE_POINT_BATCH_EDIT, {
            did: "5",
          })}
        >
          To
        </Link>
        <div className="ml-auto flex items-center gap-5">
          <MSelectLanguage />
          <ANavbarUser />
        </div>
      </div>
    </header>
  );
}
