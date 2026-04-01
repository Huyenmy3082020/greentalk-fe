export const buildSafeRegex = (pattern?: string): RegExp | null => {
  if (!pattern) return null;

  try {
    let normalized = pattern.replace(/\\\\/g, "\\");

    normalized = normalized.replace(/\[\^([\s\S]*?)\]/g, (_, content: string) => {
      const safeContent = content
        .replace(/(?<!\\)\[/g, "\\[")
        .replace(/(?<!\\)\]/g, "\\]")
        .replace(/(?<!\\)-/g, "\\-")
        .replace(/(?<!\\)\*/g, "\\*")
        .replace(/(?<!\\)\+/g, "\\+")
        .replace(/(?<!\\)\?/g, "\\?");

      return `[^${safeContent}]`;
    });

    return new RegExp(normalized);
  } catch (error) {
    console.error("Invalid regex pattern in setting.valueReg:", pattern, error);
    return null;
  }
};
