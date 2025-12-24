import type { logoVariants } from "./a-logo";
import type { VariantProps } from "class-variance-authority";

export type ALogoSize = VariantProps<typeof logoVariants>["size"];

export type ALogoProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  /** Controls the rendered height of the logo. */
  size?: ALogoSize;
  src?: string;
};
