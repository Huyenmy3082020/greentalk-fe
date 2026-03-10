import { NuqsAdapter } from "nuqs/adapters/react-router/v7";
import { Outlet } from "react-router";

import { OMetadata } from "@/components/organisms/o-metadata/o-metadata";
import { MetadataProvider } from "@/providers/metadata";

export function RootLayout() {
  return (
    <NuqsAdapter>
      <MetadataProvider>
        <OMetadata />
        <Outlet />
      </MetadataProvider>
    </NuqsAdapter>
  );
}
