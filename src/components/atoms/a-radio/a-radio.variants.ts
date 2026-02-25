import { cva } from "class-variance-authority";

export const aRadioItemVariants = cva(
  [
    "[&_svg]:fill-current [&_svg]:text-current",
    "peer aspect-square rounded-full border outline-hidden ring-offset-background",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
    "disabled:cursor-not-allowed disabled:opacity-50",
    "border-input text-primary",
    "data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-primary-foreground",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "size-4 [&_svg]:size-2",
        md: "size-4.5 [&_svg]:size-2.5",
        lg: "size-5 [&_svg]:size-3",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);
