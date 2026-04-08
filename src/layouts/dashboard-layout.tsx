import { Outlet } from "react-router";

import { MDashboardHeader, MPageHeader } from "@/components/molecules/m-header";
import { MDashboardSidebar } from "@/components/molecules/m-sidebar";
import { OAlarmPopupListener } from "@/components/organisms/o-alarm-popup";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { usePermission } from "@/hooks/use-permission";
import { PERMISSIONS } from "@/lib/constants";
import { PageHeaderProvider } from "@/providers/page-header";

export function DashboardLayout() {
  const defaultOpen = document.cookie.includes("sidebar_state=true");

  const canViewSidebar = usePermission(PERMISSIONS.DASHBOARD.SIDEBAR_VIEW);
  return (
    <SidebarProvider
      className="h-dvh supports-[height:100dvh]:h-dvh flex flex-col sm:overflow-hidden"
      defaultOpen={defaultOpen}
    >
      <PageHeaderProvider>
        <MDashboardHeader canViewSidebar={canViewSidebar} />
        <div className="flex flex-1 min-h-0">
          {canViewSidebar && <MDashboardSidebar />}
          <SidebarInset
            className="bg-background-secondary"
            style={
              {
                "--background": "var(--background-secondary)",
              } as React.CSSProperties
            }
          >
            <div className="flex flex-1 flex-col min-h-0">
              <div className="@container/main flex flex-col gap-8 min-h-0 overflow-y-auto px-6 py-8 xl:group-data-[theme-content-layout=centered]/layout:container xl:group-data-[theme-content-layout=centered]/layout:mx-auto xl:group-data-[theme-content-layout=centered]/layout:mt-8">
                <MPageHeader />
                <OAlarmPopupListener />
                <Outlet />
              </div>
            </div>
          </SidebarInset>
        </div>
      </PageHeaderProvider>
    </SidebarProvider>
  );
}
