import React from "react";

import type { ATreeItem, ATreeProps } from "./a-tree.types";

import { TreeNode } from "@/components/ui/tree";
import { cn } from "@/lib/utils";

interface TreeNodeChildrenProps {
  item: ATreeItem;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
}

const TreeNodeChildren: React.FC<TreeNodeChildrenProps> = ({ item, expandedIds, onToggle }) => {
  const hasChildren = item.children && item.children.length > 0;
  const isOpen = expandedIds.has(item.id);

  return (
    <TreeNode
      key={item.id}
      label={item.label}
      defaultOpen={item.defaultOpen}
      open={isOpen}
      onOpenChange={() => onToggle(item.id)}
    >
      {hasChildren &&
        item?.children?.map((child) => (
          <TreeNodeChildren
            key={child.id}
            item={child}
            expandedIds={expandedIds}
            onToggle={onToggle}
          />
        ))}
    </TreeNode>
  );
};

export const ATree: React.FC<ATreeProps> = ({
  items,
  className,
  expandedIds,
  onExpandedChange,
}) => {
  const [internalExpanded, setInternalExpanded] = React.useState<Set<string>>(
    expandedIds || new Set(),
  );

  const activeExpanded = expandedIds || internalExpanded;

  const handleToggle = (id: string) => {
    const newExpanded = new Set(activeExpanded);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }

    if (!expandedIds) {
      setInternalExpanded(newExpanded);
    }
    onExpandedChange?.(newExpanded);
  };

  return (
    <div className={cn(className)}>
      {items.map((item) => (
        <TreeNodeChildren
          key={item.id}
          item={item}
          expandedIds={activeExpanded}
          onToggle={handleToggle}
        />
      ))}
    </div>
  );
};
