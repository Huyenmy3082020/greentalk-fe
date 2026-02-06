import { AnimatePresence, motion } from "motion/react";
import React from "react";

import type { ACollapsibleProps } from "./a-collapsible.types";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

export const ACollapsible = React.forwardRef<HTMLDivElement, ACollapsibleProps>(
  (
    { children, trigger, open, onOpenChange, className, classNames, duration = 0.35, ...props },
    ref,
  ) => {
    return (
      <Collapsible ref={ref} open={open} onOpenChange={onOpenChange} className={className}>
        {trigger && (
          <CollapsibleTrigger className={classNames?.trigger} {...props}>
            {trigger}
          </CollapsibleTrigger>
        )}

        <CollapsibleContent forceMount>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="collapsible-panel"
                data-slot="collapsible-panel"
                initial={{ height: 0, opacity: 0, "--mask-stop": "0%", y: 20 }}
                animate={{
                  height: "auto",
                  opacity: 1,
                  "--mask-stop": "100%",
                  y: 0,
                }}
                exit={{ height: 0, opacity: 0, "--mask-stop": "0%", y: 20 }}
                transition={{ duration, ease: "easeInOut" }}
                style={{
                  maskImage:
                    "linear-gradient(black var(--mask-stop), transparent var(--mask-stop))",
                  WebkitMaskImage:
                    "linear-gradient(black var(--mask-stop), transparent var(--mask-stop))",
                  overflow: "hidden",
                }}
                className="p-1"
              >
                {children}
              </motion.div>
            )}
          </AnimatePresence>
        </CollapsibleContent>
      </Collapsible>
    );
  },
);

ACollapsible.displayName = "ACollapsible";
