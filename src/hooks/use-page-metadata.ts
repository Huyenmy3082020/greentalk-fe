import { useEffect } from "react";

import type { MetadataInput } from "@/types";

import { stableStringify } from "@/lib/helpers/metadata-helper";
import { useMetadata } from "@/providers/seo.context";

/**
 * Set per-page metadata overrides (merged on top of route SEO + defaults).
 *
 * Usage:
 * - Call once near the top of a page component
 * - Use `useMemo` for the object if it depends on props/state
 */
export function usePageMetadata(seo?: MetadataInput) {
  const { setPageMetadata } = useMetadata();

  // Avoid infinite update loops when callers pass object literals:
  // depend on deep-stable hash only.
  const seoKey = stableStringify(seo ?? null);

  useEffect(() => {
    if (seoKey === "null") {
      setPageMetadata(undefined);
      return () => setPageMetadata(undefined);
    }

    // Recreate a stable object from the key so the effect doesn't need `seo` in deps.
    setPageMetadata(JSON.parse(seoKey) as MetadataInput);
    return () => setPageMetadata(undefined);
  }, [seoKey, setPageMetadata]);
}
