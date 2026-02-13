import { BASE_URL } from "../constants/url";

export function getFullUrl(path?: string | null): string | undefined {
  if (!path) return undefined;

  return path.startsWith("http") ? path : `${BASE_URL}${path}`;
}
