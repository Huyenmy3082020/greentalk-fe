import React from "react";
import { Outlet } from "react-router";

import { OMetadata } from "@/components/organisms/o-metadata/o-metadata";
import { MetadataProvider } from "@/providers/metadata";

export function RootLayout() {
  return (
    <MetadataProvider>
      <OMetadata />
      <React.Suspense>
        <Outlet />
      </React.Suspense>
    </MetadataProvider>
  );
}
