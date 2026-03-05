import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

/**
 * Describes a single field-mapping rule for server-side error handling.
 *
 * @template T - The form's field value type (inferred from `UseFormReturn`).
 */
interface FieldRule<T extends FieldValues> {
  /**
   * Regex used to test the `invalidField` string returned by the API.
   * If the regex matches, this rule is applied.
   */
  pattern: RegExp;

  /**
   * Maps the regex match result to the corresponding form field path.
   *
   * @param match - The `RegExpMatchArray` produced by the matching pattern.
   * @returns A valid `Path<T>` pointing to the erroneous form field.
   */
  getFieldPath: (match: RegExpMatchArray) => Path<T>;

  /**
   * Optional tab identifier to switch to when this error occurs.
   * Only used when a `setActiveTab` callback is provided to `applyServerFieldError`.
   */
  tab?: string;
}

/**
 * Description: Applies a server-returned field error to a react-hook-form instance by matching
 * the API `invalidField` value against a prioritised list of `FieldRule` entries.
 * The first matching rule wins; subsequent rules are ignored.
 *
 * Responsibilities:
 *  1. Iterate through `rules` until a pattern matches `invalidField`.
 *  2. Derive the form field path via the rule's `getFieldPath` factory.
 *  3. Set the server error on the resolved field.
 *  4. Optionally switch the active tab when the rule declares one.
 *  5. Move focus to the erroneous field.
 *
 * @template T - Inferred form field value type.
 * @param {UseFormReturn<T>} form - The react-hook-form instance.
 * @param {string} invalidField - The field identifier returned by the API (e.g. `"emailAddress2"`).
 * @param {string | undefined} message - The human-readable error message from the API response.
 * @param {FieldRule<T>[]} rules - Ordered list of matching rules to evaluate.
 * @param {(tab: string) => void} [setActiveTab] - Optional callback to switch the visible tab.
 */
export function applyServerFieldError<T extends FieldValues>(
  form: UseFormReturn<T>,
  invalidField: string,
  message: string | undefined,
  rules: FieldRule<T>[],
  setActiveTab?: (tab: string) => void,
): void {
  for (const rule of rules) {
    const match = invalidField.match(rule.pattern);
    if (match) {
      const fieldPath = rule.getFieldPath(match);
      form.setError(fieldPath, { type: "server", message });
      if (rule.tab) setActiveTab?.(rule.tab);
      form.setFocus(fieldPath);
      return;
    }
  }
}
