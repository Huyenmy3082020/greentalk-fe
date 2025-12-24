import type { AButtonProps } from "../a-button";
import type { aInputGroupButtonVariants, inputGroupVariants } from "./a-input-group";
import type { VariantProps } from "class-variance-authority";

export type AInputGroupVariant = VariantProps<typeof inputGroupVariants>["variant"];

/**
 * Props for `AInputGroup`.
 *
 * Composes an input with optional start/end addons and supports
 * custom styling for each visual slot.
 */
export type AInputGroupProps = {
  /** Content rendered before the input (e.g. icon, label, prefix). */
  startAddon?: React.ReactNode;
  /** Content rendered after the input (e.g. button, suffix, icon). */
  endAddon?: React.ReactNode | React.ReactNode[];
  /** Optional class names for group and addon elements. */
  classnames?: {
    /** Extra classes for the input element. */
    input?: string;
    /** Extra classes for the outer group container. */
    group?: string;
    /** Extra classes for the start addon container. */
    start?: string;
    /** Extra classes for the end addon container. */
    end?: string;
  };
  /** Optional label rendered above the input as a floating label. */
  label?: string;
} & React.InputHTMLAttributes<HTMLInputElement> & {
    variant?: AInputGroupVariant;
  };

/**
 * Props for `AInputGroupAddon`.
 *
 * Defines the addon content and its alignment relative to the group.
 */
export type AInputGroupAddonProps = {
  /** Content rendered inside the addon (text or custom nodes). */
  content: React.ReactNode | React.ReactNode[];
  /** Alignment of the addon within the group. */
  align?: "inline-start" | "inline-end" | "block-start" | "block-end";
  /** Additional classes applied to the addon container. */
  className?: string;
};

export type AInputGroupButtonSize = VariantProps<typeof aInputGroupButtonVariants>["size"];

/**
 * Props for `AInputGroupButton`.
 *
 * Specialised button used within an input group.
 * Inherits most `AButton` props but overrides the `size` handling.
 */
export type AInputGroupButtonProps = {
  /** Size variant of the group button. */
  size?: AInputGroupButtonSize;
} & Omit<AButtonProps, "size">;
