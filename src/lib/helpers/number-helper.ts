export const getFirstErrorMessage = (obj: unknown): string | undefined => {
  if (!obj || typeof obj !== "object") return undefined;
  const record = obj as Record<string, unknown>;
  if (typeof record.message === "string") return record.message;

  for (const value of Object.values(record)) {
    const msg = getFirstErrorMessage(value);
    if (msg) return msg;
  }
  return undefined;
};
