import { ENV } from "../configs";

export function getFullUrl(path?: string | null): string | undefined {
  if (!path) return undefined;

  return path.startsWith("http") ? path : `${ENV.VITE_IMAGE_URL}${path}`;
}
