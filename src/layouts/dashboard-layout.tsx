import { Outlet } from "react-router";

import { MDashboardHeader, MPageHeader } from "@/components/molecules/m-header";
import { MDashboardSidebar } from "@/components/molecules/m-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export function DashboardLayout() {
  return (
    <SidebarProvider className="flex flex-col">
      <MDashboardHeader />
      <div className="flex flex-1">
        <MDashboardSidebar />
        <SidebarInset
          className="bg-background-secondary"
          style={
            {
              "--background": "var(--background-secondary)",
            } as React.CSSProperties
          }
        >
          <div className="flex flex-1 flex-col">
            <div className="@container/main px-6 py-8 xl:group-data-[theme-content-layout=centered]/layout:container xl:group-data-[theme-content-layout=centered]/layout:mx-auto xl:group-data-[theme-content-layout=centered]/layout:mt-8 space-y-8">
              <MPageHeader />
              <Outlet />
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
