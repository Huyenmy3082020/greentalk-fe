import { ChevronRight } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router";

import type { NavItemProps } from "./a-navbar.types";

import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { isPathActive } from "@/lib/helpers";
import { cn } from "@/lib/utils";

export function NavItem({ route }: NavItemProps) {
  const location = useLocation();
  const { state, open, isMobile, setOpenMobile, toggleSidebar } = useSidebar();
  const { t } = useTranslation("common");
  const isCollapsed = state === "collapsed";
  const isActive = isPathActive(location.pathname, route.path);

  const hasChildren = route.children && route.children.length > 0;

  const Icon = route.icon;

  const sidebarTitle = useMemo(() => t(route.sidebarTitle ?? ""), [t, route.sidebarTitle]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isMobile) {
      e.stopPropagation();
      return;
    }
    if (!open) {
      e.stopPropagation();
      e.preventDefault();
      toggleSidebar();
    }
  };

  if (hasChildren) {
    return (
      <Collapsible asChild defaultOpen={isActive} className="group/collapsible">
        <SidebarMenuItem>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              tooltip={sidebarTitle}
              className={cn(
                "h-10! transition-all text-base font-bold cursor-pointer",
                "group-data-[collapsible=icon]:size-10!",
                {
                  "bg-sidebar-accent text-primary data-[state=open]:hover:text-primary": isActive,
                },
              )}
              onClick={handleClick}
            >
              {Icon && (
                <Icon
                  className={cn("size-6! transition-colors", {
                    "text-primary": isActive,
                  })}
                />
              )}
              <span className={cn("whitespace-nowrap")}>{sidebarTitle}</span>
              <ChevronRight
                className={cn(
                  "size-6! ml-auto transition-transform duration-200",
                  "group-data-[state=open]/collapsible:rotate-90",
                )}
              />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {route.children?.map((child) => {
                const ChildIcon = child?.icon;
                const isChildActive = isPathActive(location.pathname, child.path);
                return (
                  <SidebarMenuSubItem key={child.path}>
                    <SidebarMenuSubButton
                      asChild
                      isActive={isChildActive}
                      className={cn(
                        "h-8",
                        "data-[active=true]:bg-transparent data-[active=true]:hover:bg-sidebar-accent data-[active=true]:hover:text-sidebar-accent-foreground",
                      )}
                    >
                      <Link to={child.path} onClick={() => isMobile && setOpenMobile(false)}>
                        {ChildIcon && <ChildIcon />}
                        <span
                          className={cn("whitespace-nowrap font-medium", {
                            "text-primary": isChildActive,
                          })}
                        >
                          {t(child.sidebarTitle ?? "")}
                        </span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                );
              })}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    );
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        tooltip={sidebarTitle}
        isActive={isActive}
        className={cn(
          "h-10! transition-colors font-bold",
          isActive && "bg-sidebar-accent text-primary",
        )}
      >
        <Link to={route.path}>
          {Icon && <Icon className="size-6" />}
          <span>{sidebarTitle}</span>
          {route.badge && !isCollapsed && (
            <Badge
              variant="secondary"
              className="ml-auto bg-sidebar-primary text-sidebar-primary-foreground text-xs px-1.5 py-0"
            >
              {route.badge}
            </Badge>
          )}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
