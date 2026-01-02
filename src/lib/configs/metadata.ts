import type { MetadataAppConfig } from "@/types";

export const METADATA_CONFIG: MetadataAppConfig = {
  siteName: "Green Talk",
  defaults: {
    robots: {
      index: true,
      follow: true,
    },
    twitter: {
      card: "summary",
    },
    og: {
      type: "website",
    },
  },
};
