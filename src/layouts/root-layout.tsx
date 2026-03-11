import { NuqsAdapter } from "nuqs/adapters/react-router/v7";
import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";

import { OMetadata } from "@/components/organisms/o-metadata/o-metadata";
import { MetadataProvider } from "@/providers/metadata";
import { useRouteSearchStore } from "@/stores";

export function RootLayout() {
  const location = useLocation();
  const rememberSearch = useRouteSearchStore((state) => state.rememberSearch);
  const clearRememberedSearch = useRouteSearchStore((state) => state.clearRememberedSearch);

  useEffect(() => {
    if (location.search) {
      rememberSearch(location.pathname, location.search);
    } else {
      clearRememberedSearch(location.pathname);
    }
  }, [location.pathname, location.search, rememberSearch, clearRememberedSearch]);

  return (
    <NuqsAdapter>
      <MetadataProvider>
        <OMetadata />
        <Outlet />
      </MetadataProvider>
    </NuqsAdapter>
  );
}
