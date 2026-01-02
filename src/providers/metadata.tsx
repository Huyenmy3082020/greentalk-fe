import React, { createContext, useCallback, useContext, useMemo, useState } from "react";

import type { MetadataInput, MetadataRuntimeContextValue } from "@/types";

export const MetadataRuntimeContext = createContext<MetadataRuntimeContextValue | null>(null);

export function MetadataProvider({ children }: { children: React.ReactNode }) {
  const [pageMetadata, setPageMetadataState] = useState<MetadataInput | undefined>(undefined);

  const setPageMetadata = useCallback((value?: MetadataInput) => {
    setPageMetadataState(value);
  }, []);

  const value = useMemo<MetadataRuntimeContextValue>(
    () => ({ pageMetadata, setPageMetadata }),
    [pageMetadata, setPageMetadata],
  );

  return (
    <MetadataRuntimeContext.Provider value={value}>{children}</MetadataRuntimeContext.Provider>
  );
}

export function useMetadata() {
  const ctx = useContext(MetadataRuntimeContext);
  if (!ctx) {
    throw new Error("useMetadata must be used within <MetadataProvider />");
  }
  return ctx;
}
