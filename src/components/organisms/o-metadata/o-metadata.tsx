import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useMatches } from "react-router";

import type { RouteHandleWithMetadata } from "./o-metadata.types";

import { METADATA_CONFIG } from "@/lib/configs/metadata";
import { buildCanonicalUrl, mergeSeo, robotsToString } from "@/lib/helpers/metadata-helper";
import { useMetadata } from "@/providers/metadata";

function translateMaybeKey(t: (key: string) => string, value?: string, key?: string) {
  if (value) return value;
  if (!key) return undefined;
  return t(key);
}

export function OMetadata() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const matches = useMatches();
  const { pageMetadata } = useMetadata();

  const routeSeo = (matches.at(-1)?.handle as RouteHandleWithMetadata | undefined)?.seo;

  const merged = mergeSeo(mergeSeo(METADATA_CONFIG.defaults ?? {}, routeSeo), pageMetadata);

  const title = translateMaybeKey(t, merged.title, merged.titleKey);
  const description = translateMaybeKey(t, merged.description, merged.descriptionKey);

  const canonicalUrl = buildCanonicalUrl({
    baseUrl: METADATA_CONFIG.baseUrl,
    canonicalUrl: merged.canonicalUrl,
    canonicalPath: merged.canonicalPath,
    pathname: location.pathname,
  });

  const ogTitle = translateMaybeKey(t, merged.og?.title, merged.og?.titleKey);
  const ogDescription = translateMaybeKey(t, merged.og?.description, merged.og?.descriptionKey);

  const twitterTitle = translateMaybeKey(t, merged.twitter?.title, merged.twitter?.titleKey);
  const twitterDescription = translateMaybeKey(
    t,
    merged.twitter?.description,
    merged.twitter?.descriptionKey,
  );

  const robots = robotsToString(merged.robots);

  // Title strategy: "{Page} | {SiteName}"
  const computedTitle =
    title && METADATA_CONFIG.siteName
      ? `${title} | ${METADATA_CONFIG.siteName}`
      : (title ?? METADATA_CONFIG.siteName);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = i18n.language.split("-")[0] ?? "en";
  }, [i18n.language]);

  return (
    <>
      {/* React 19 can hoist these into <head> and update on client-side navigation */}
      {computedTitle ? <title key="title">{computedTitle}</title> : null}

      {/* canonical */}
      {canonicalUrl ? <link key="link:canonical" rel="canonical" href={canonicalUrl} /> : null}

      {/* primary meta */}
      {description ? (
        <meta key="meta:description" name="description" content={description} />
      ) : null}
      {robots ? <meta key="meta:robots" name="robots" content={robots} /> : null}

      {/* open graph */}
      {ogTitle ? <meta key="og:title" property="og:title" content={ogTitle} /> : null}
      {ogDescription ? (
        <meta key="og:description" property="og:description" content={ogDescription} />
      ) : null}
      {merged.og?.type ? <meta key="og:type" property="og:type" content={merged.og.type} /> : null}
      {canonicalUrl ? <meta key="og:url" property="og:url" content={canonicalUrl} /> : null}
      {merged.og?.image ? (
        <meta key="og:image" property="og:image" content={merged.og.image} />
      ) : null}
      {METADATA_CONFIG.siteName ? (
        <meta key="og:site_name" property="og:site_name" content={METADATA_CONFIG.siteName} />
      ) : null}
      {merged.og?.locale ? (
        <meta key="og:locale" property="og:locale" content={merged.og.locale} />
      ) : null}

      {/* twitter */}
      {merged.twitter?.card ? (
        <meta key="twitter:card" name="twitter:card" content={merged.twitter.card} />
      ) : null}
      {twitterTitle ? (
        <meta key="twitter:title" name="twitter:title" content={twitterTitle} />
      ) : null}
      {twitterDescription ? (
        <meta key="twitter:description" name="twitter:description" content={twitterDescription} />
      ) : null}
      {merged.twitter?.image ? (
        <meta key="twitter:image" name="twitter:image" content={merged.twitter.image} />
      ) : null}
      {merged.twitter?.site ? (
        <meta key="twitter:site" name="twitter:site" content={merged.twitter.site} />
      ) : null}
      {merged.twitter?.creator ? (
        <meta key="twitter:creator" name="twitter:creator" content={merged.twitter.creator} />
      ) : null}

      {/* extra meta */}
      {(merged.meta ?? []).map((m) => {
        const key = m.name
          ? `meta:name:${m.name}`
          : m.property
            ? `meta:prop:${m.property}`
            : undefined;
        if (!key) return null;
        if (m.name) return <meta key={key} name={m.name} content={m.content} />;
        if (m.property) return <meta key={key} property={m.property} content={m.content} />;
        return null;
      })}
    </>
  );
}
