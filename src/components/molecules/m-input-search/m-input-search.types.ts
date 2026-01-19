export type MInputSearchProps = {
  /** Whether the button search is loading */
  isLoading?: boolean;
  /** Whether the button is disabled */
  disabled?: boolean;
  /** Called when user triggers a search (button click). Receives current input value if available. */
  onSearch?: (value?: string | number | readonly string[] | undefined) => void;
} & React.InputHTMLAttributes<HTMLInputElement>;
