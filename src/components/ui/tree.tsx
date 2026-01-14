import { cva, type VariantProps } from "class-variance-authority";
import { Minus, Plus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import * as React from "react";

import { cn } from "@/lib/utils";

// Context for tracking tree depth level
const TreeLevelContext = React.createContext<number>(0);

const useTreeLevel = () => React.useContext(TreeLevelContext);

const treeVariants = cva("flex flex-col", {
  variants: {
    variant: {
      default: "",
      bordered: "divide-y divide-border",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

interface TreeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof treeVariants> {}

const Tree = React.forwardRef<HTMLDivElement, TreeProps>(
  ({ className, variant, ...props }, ref) => {
    return (
      <TreeLevelContext.Provider value={0}>
        <div ref={ref} className={cn(treeVariants({ variant }), className)} {...props} />
      </TreeLevelContext.Provider>
    );
  },
);
Tree.displayName = "Tree";

const treeGroupVariants = cva("", {
  variants: {
    variant: {
      default: "",
      dashed: "border-2 border-dashed border-accent-highlight rounded-lg p-3",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

interface TreeGroupContextValue {
  isOpen: boolean;
  toggle: () => void;
}

const TreeGroupContext = React.createContext<TreeGroupContextValue | undefined>(undefined);

const useTreeGroup = () => {
  const context = React.useContext(TreeGroupContext);
  if (!context) {
    throw new Error("useTreeGroup must be used within a TreeGroup");
  }
  return context;
};

interface TreeGroupProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof treeGroupVariants> {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const TreeGroup = React.forwardRef<HTMLDivElement, TreeGroupProps>(
  (
    {
      className,
      variant,
      defaultOpen = false,
      open: controlledOpen,
      onOpenChange,
      children,
      ...props
    },
    ref,
  ) => {
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const isOpen = controlledOpen !== undefined ? controlledOpen : uncontrolledOpen;
    const level = useTreeLevel();

    const toggle = React.useCallback(() => {
      const newState = !isOpen;
      if (controlledOpen === undefined) {
        setUncontrolledOpen(newState);
      }
      onOpenChange?.(newState);
    }, [isOpen, controlledOpen, onOpenChange]);

    return (
      <TreeGroupContext.Provider value={{ isOpen, toggle }}>
        <TreeLevelContext.Provider value={level + 1}>
          <div
            ref={ref}
            className={cn(treeGroupVariants({ variant }), "py-2", className)}
            {...props}
          >
            {children}
          </div>
        </TreeLevelContext.Provider>
      </TreeGroupContext.Provider>
    );
  },
);
TreeGroup.displayName = "TreeGroup";

interface TreeGroupTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  showIcon?: boolean;
}

const TreeGroupTrigger = React.forwardRef<HTMLButtonElement, TreeGroupTriggerProps>(
  ({ className, children, showIcon = true, ...props }, ref) => {
    const { isOpen, toggle } = useTreeGroup();

    return (
      <button
        ref={ref}
        type="button"
        onClick={toggle}
        className={cn(
          "flex items-center gap-2 text-left font-medium text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className,
        )}
        aria-expanded={isOpen}
        {...props}
      >
        {showIcon && (
          <motion.span
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-full border-2 transition-colors",
              isOpen
                ? "border-destructive text-destructive"
                : "border-tree-expand text-tree-expand",
            )}
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isOpen ? (
                <motion.span
                  key="minus"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Minus className="h-3 w-3" strokeWidth={3} />
                </motion.span>
              ) : (
                <motion.span
                  key="plus"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Plus className="h-3 w-3" strokeWidth={3} />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.span>
        )}
        {children}
      </button>
    );
  },
);
TreeGroupTrigger.displayName = "TreeGroupTrigger";

interface TreeGroupContentProps {
  className?: string;
  children?: React.ReactNode;
}

const TreeGroupContent = React.forwardRef<HTMLDivElement, TreeGroupContentProps>(
  ({ className, children }, ref) => {
    const { isOpen } = useTreeGroup();

    return (
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            ref={ref}
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: {
                height: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                opacity: { duration: 0.25, delay: 0.05 },
              },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: {
                height: { duration: 0.25, ease: [0.4, 0, 0.2, 1] },
                opacity: { duration: 0.15 },
              },
            }}
            className={cn("overflow-hidden mt-2 pl-3", className)}
          >
            <motion.div
              initial={{ y: -10 }}
              animate={{ y: 0 }}
              exit={{ y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  },
);
TreeGroupContent.displayName = "TreeGroupContent";

interface TreeItemProps {
  isLast?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const TreeItem = React.forwardRef<HTMLDivElement, TreeItemProps>(
  ({ className, children, isLast = false }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={cn("relative flex items-center py-0.5", className)}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        {/* Tree connector lines */}
        <div className="relative mr-2 flex h-full items-center">
          {/* Vertical line */}
          <div
            className={cn(
              "absolute left-[3px] w-px bg-gray-400",
              isLast ? "top-0 h-1/2" : "inset-y-0 h-full",
            )}
          />
          {/* Horizontal line */}
          <div className="ml-[3px] h-px w-3 bg-gray-400" />
          {/* Dot */}
          <div className="ml-0.5 h-1.5 w-1.5 rounded-full bg-gray-400" />
        </div>
        <span className="text-sm text-muted-foreground">{children}</span>
      </motion.div>
    );
  },
);
TreeItem.displayName = "TreeItem";

interface TreeBranchProps {
  className?: string;
  children?: React.ReactNode;
}

const TreeBranch = React.forwardRef<HTMLDivElement, TreeBranchProps>(
  ({ className, children }, ref) => {
    const childArray = React.Children.toArray(children);

    return (
      <div ref={ref} className={cn("relative", className)}>
        {/* Main vertical line on the left */}
        <div className="absolute left-[3px] top-0 h-full w-px bg-gray-400" />

        {React.Children.map(childArray, (child, index) => {
          if (React.isValidElement<TreeItemProps>(child)) {
            return React.cloneElement(child, {
              isLast: index === childArray.length - 1,
            });
          }
          return child;
        })}
      </div>
    );
  },
);
TreeBranch.displayName = "TreeBranch";

// Nested TreeNode component for multi-level trees
interface TreeNodeProps {
  label: React.ReactNode;
  isLast?: boolean;
  defaultOpen?: boolean;
  children?: React.ReactNode;
  className?: string;
}

const TreeNode = React.forwardRef<HTMLDivElement, TreeNodeProps>(
  ({ label, isLast = false, defaultOpen = false, children, className }, ref) => {
    const [isOpen, setIsOpen] = React.useState(defaultOpen);
    const hasChildren = React.Children.count(children) > 0;
    const level = useTreeLevel();

    return (
      <TreeLevelContext.Provider value={level + 1}>
        <motion.div
          ref={ref}
          className={cn("relative", className)}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2, delay: level * 0.05 }}
        >
          {/* Tree connector lines */}
          <div className="absolute left-[3px] top-0 h-full">
            {/* Vertical line - extends full height unless last item */}
            <div
              className={cn(
                "absolute left-0 w-px bg-gray-400",
                isLast ? "top-0 h-3" : "inset-y-0 h-full",
              )}
            />
          </div>

          {/* Node row */}
          <div className="relative flex items-center py-1 pl-0">
            {/* Horizontal connector */}
            <div className="flex items-center">
              <div className="ml-[3px] h-px w-3 bg-gray-400" />

              {hasChildren ? (
                <button
                  type="button"
                  onClick={() => setIsOpen(!isOpen)}
                  className={cn(
                    "ml-0.5 flex h-4 w-4 items-center justify-center rounded-sm border transition-colors",
                    isOpen
                      ? "border-destructive text-destructive"
                      : "border-tree-expand text-tree-expand",
                  )}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {isOpen ? (
                      <motion.span
                        key="minus"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Minus className="h-2.5 w-2.5" strokeWidth={3} />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="plus"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <Plus className="h-2.5 w-2.5" strokeWidth={3} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              ) : (
                <div className="ml-0.5 h-1.5 w-1.5 rounded-full bg-gray-400" />
              )}
            </div>

            <span className="ml-2 text-sm text-foreground">{label}</span>
          </div>

          {/* Children container */}
          <AnimatePresence initial={false}>
            {hasChildren && isOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{
                  height: "auto",
                  opacity: 1,
                  transition: {
                    height: { duration: 0.3, ease: [0.4, 0, 0.2, 1] },
                    opacity: { duration: 0.25, delay: 0.05 },
                  },
                }}
                exit={{
                  height: 0,
                  opacity: 0,
                  transition: {
                    height: { duration: 0.25, ease: [0.4, 0, 0.2, 1] },
                    opacity: { duration: 0.15 },
                  },
                }}
                className="relative overflow-hidden pl-6"
              >
                {/* Extended vertical line for children */}
                {!isLast && <div className="absolute left-[3px] top-0 h-full w-px bg-gray-400" />}

                <motion.div
                  initial={{ y: -10 }}
                  animate={{ y: 0 }}
                  exit={{ y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {React.Children.map(children, (child, index) => {
                    if (React.isValidElement<TreeNodeProps>(child)) {
                      return React.cloneElement(child, {
                        isLast: index === React.Children.count(children) - 1,
                      });
                    }
                    return child;
                  })}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </TreeLevelContext.Provider>
    );
  },
);
TreeNode.displayName = "TreeNode";

export {
  Tree,
  TreeGroup,
  TreeGroupTrigger,
  TreeGroupContent,
  TreeItem,
  TreeBranch,
  TreeNode,
  useTreeGroup,
  useTreeLevel,
};
