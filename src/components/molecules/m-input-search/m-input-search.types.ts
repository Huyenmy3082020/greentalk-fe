import type { AInputGroupProps } from "@/components/atoms/a-input-group";

export type MInputSearchProps = {
  /** Called when user triggers a search (button click). Receives current input value if available. */
  onSearch?: (value?: string | number | readonly string[] | undefined) => void;
} & AInputGroupProps;
