"use client";

import { SidebarIcon } from "lucide-react";
import * as React from "react";

import { AButton } from "@/components/atoms/a-button";
import { ALogo } from "@/components/atoms/a-logo";
import { ALogoCompany } from "@/components/atoms/a-logo/a-logo-company";
import { NavItem } from "@/components/atoms/a-navbar/a-navbar-item";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  useSidebar,
} from "@/components/ui/sidebar";
import { getSidebarRoutes } from "@/lib/helpers/routes-helper";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores";

export function MDashboardSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { toggleSidebar } = useSidebar();
  const routes = useAuthStore((state) => state.routes);
  const sidebarRoutes = React.useMemo(() => getSidebarRoutes(routes), [routes]);
  return (
    <Sidebar
      collapsible="icon"
      className="top-(--header-height) h-[calc(100dvh-var(--header-height))]! supports-[height:100dvh]:h-[calc(100dvh-var(--header-height))]"
      {...props}
    >
      <SidebarHeader className="pb-0">
        <SidebarMenu className="flex flex-row items-center justify-center">
          <ALogo size="sm" className="sm:hidden flex-1" />
          <AButton
            className={cn(
              "ml-auto p-2! transition-all duration-700 ease-linear",
              "group-data-[collapsible=icon]:mx-auto",
            )}
            variant="ghost"
            onClick={toggleSidebar}
          >
            <SidebarIcon className="size-6!" />
          </AButton>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup className="p-4">
          <SidebarMenu className="gap-0">
            {sidebarRoutes?.map((route) => (
              <NavItem key={route.path} route={route} />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <ALogoCompany size="lg" />
      </SidebarFooter>
    </Sidebar>
  );
}
