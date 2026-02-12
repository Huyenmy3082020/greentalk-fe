import type { AButtonProps } from "@/components/atoms/a-button/a-button.types";

/**
 * Window options for popup window
 */
export type PopupWindowOptions = {
  /** Width of the popup window in pixels. */
  width?: number;
  /** Height of the popup window in pixels. */
  height?: number;
  /** Left position of the popup window in pixels. */
  left?: number;
  /** Top position of the popup window in pixels. */
  top?: number;
  /** Whether to show the menubar. */
  menubar?: boolean;
  /** Whether to show the toolbar. */
  toolbar?: boolean;
  /** Whether to show the location bar. */
  location?: boolean;
  /** Whether to show the status bar. */
  status?: boolean;
  /** Whether the window is resizable. */
  resizable?: boolean;
  /** Whether to show scrollbars. */
  scrollbars?: boolean;
};

/**
 * Props for `APopupWindow`.
 *
 * A component that opens a new browser window when clicked.
 * Similar to dialog components but opens a new window instead.
 */
export type APopupWindowProps = {
  /** The URL or route to open in the popup window. */
  url: string;
  /** The name of the window. Used to target the same window if opened multiple times. */
  windowName?: string;
  /** Window options for the popup. */
  windowOptions?: PopupWindowOptions;
  /** Optional trigger element (button) to open the popup. If not provided, renders a default button. */
  children?: React.ReactNode;
  /** Callback fired when the popup window is opened. */
  onOpen?: (window: Window | null) => void;
  /** Callback fired when the popup window is closed. */
  onClose?: () => void;
} & Omit<AButtonProps, "onClick">;

export type APopupWindowHandle = {
  open: () => void;
};
