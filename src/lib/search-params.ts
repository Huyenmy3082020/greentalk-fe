import { createSerializer, parseAsString } from "nuqs";

/**
 * Configuration schema for Point Information search parameters.
 * Uses `nuqs` parsers to define how data is read from and written to the URL.
 */
export const searchParams = {
  /** The unique identifier for a point (Point ID) */
  pid: parseAsString.withDefault(""),
  id: parseAsString.withDefault(""),
  type: parseAsString.withDefault(""),
  uid: parseAsString.withDefault(""),
  cid: parseAsString.withDefault(""),
  did: parseAsString.withDefault(""),
};

/**
 * A powerful URL serializer built from `searchParams`.
 * Use this to generate type-safe URL strings for navigation.
 * * @example
 * // 1. Basic usage with a path string:
 * const url = serializeUrl("/dashboard/edit", { pid: "123" });
 * // Result: "/dashboard/edit?pid=123"
 * * @example
 * // 2. Usage with React Router <Link> component:
 * <Link to={serializeUrl(ROUTES.POINT_EDIT, { pid: row.original.id })}>
 * <SquarePenIcon />
 * </Link>
 * * @param base - The base path (e.g., "/products" or a route constant)
 * @param values - An object containing the parameters to serialize.
 * TypeScript will enforce keys defined in `searchParams`.
 * @returns A formatted URL string with query parameters.
 */
export const serializeUrl = createSerializer(searchParams);
