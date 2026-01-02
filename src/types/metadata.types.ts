export type SeoMetaTag = {
  name?: string;
  property?: string;
  content: string;
};

export type SeoRobots = {
  index?: boolean;
  follow?: boolean;
  noarchive?: boolean;
  nosnippet?: boolean;
  noimageindex?: boolean;
  nocache?: boolean;
};

export type SeoOpenGraph = {
  title?: string;
  titleKey?: string;
  description?: string;
  descriptionKey?: string;
  type?: string;
  url?: string;
  image?: string;
  siteName?: string;
  locale?: string;
};

export type SeoTwitterCard = "summary" | "summary_large_image" | "app" | "player";

export type SeoTwitter = {
  card?: SeoTwitterCard;
  title?: string;
  titleKey?: string;
  description?: string;
  descriptionKey?: string;
  image?: string;
  site?: string;
  creator?: string;
};

export type MetadataInput = {
  /**
   * Page title (already localized).
   * If both `title` and `titleKey` are provided, `title` wins.
   */
  title?: string;
  /**
   * i18n key for the page title (e.g. "sidebar.reports.dailyMonthlyYearly" or "auth:login")
   */
  titleKey?: string;
  /**
   * Meta description (already localized).
   * If both `description` and `descriptionKey` are provided, `description` wins.
   */
  description?: string;
  /**
   * i18n key for meta description
   */
  descriptionKey?: string;
  /**
   * Canonical URL override (absolute URL).
   * If provided, it wins over `canonicalPath`.
   */
  canonicalUrl?: string;
  /**
   * Canonical path override (e.g. "/auth/login").
   */
  canonicalPath?: string;
  robots?: SeoRobots;
  og?: SeoOpenGraph;
  twitter?: SeoTwitter;
  /**
   * Extra meta tags (for custom integrations).
   * Use `name` for standard tags and `property` for OpenGraph-like tags.
   */
  meta?: SeoMetaTag[];
};

export type MetadataAppConfig = {
  /**
   * Application/site name appended to titles.
   * Example: "Green Talk"
   */
  siteName: string;
  /**
   * Default description if a route/page doesn't specify one.
   */
  defaultDescription?: string;
  /**
   * Absolute base URL used to construct canonical URLs when possible.
   * If omitted, we fall back to `window.location.origin` at runtime.
   */
  baseUrl?: string;
  /**
   * Default metadata applied to every page before route/page overrides.
   */
  defaults?: MetadataInput;
};

export type MetadataRuntimeContextValue = {
  /**
   * Page-level override applied on top of route-level SEO.
   * Set by `usePageMetadata()`.
   */
  pageMetadata?: MetadataInput;
  setPageMetadata: (value?: MetadataInput) => void;
};
