import { Outlet } from "react-router";

import { MDashboardHeader } from "@/components/molecules/m-header";
import { MDashboardSidebar } from "@/components/molecules/m-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export function DashboardLayout() {
  return (
    <SidebarProvider className="flex flex-col">
      <MDashboardHeader />
      <div className="flex flex-1">
        <MDashboardSidebar />
        <SidebarInset>
          <Outlet />
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
