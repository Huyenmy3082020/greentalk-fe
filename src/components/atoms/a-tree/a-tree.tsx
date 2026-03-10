import React from "react";

import type { ATreeItem, ATreeProps } from "./a-tree.types";

import { TreeNode } from "@/components/ui/tree";
import { cn } from "@/lib/utils";

const TreeNodeChildren: React.FC<{ item: ATreeItem }> = ({ item }) => {
  const hasChildren = item.children && item.children.length > 0;

  return (
    <TreeNode key={item.id} label={item.label} defaultOpen={item.defaultOpen}>
      {hasChildren &&
        item?.children?.map((child) => <TreeNodeChildren key={child.id} item={child} />)}
    </TreeNode>
  );
};

export const ATree: React.FC<ATreeProps> = ({ items, className }) => {
  return (
    <div className={cn(className)}>
      {items.map((item) => (
        <TreeNodeChildren key={item.id} item={item} />
      ))}
    </div>
  );
};
