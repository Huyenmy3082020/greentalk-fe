"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import type { ACheckboxTreeItemProps, ACheckboxTreeProps } from "./a-checkbox-tree.types";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { cn } from "@/lib/utils";

// Recursive tree item component
const ACheckboxTreeItem: React.FC<ACheckboxTreeItemProps> = ({
  item,
  level,
  selectedIds,
  expandedIds,
  onToggleExpand,
  onChangeSelection,
  disabled,
  cascadeMode = "both",
}) => {
  const { t } = useTranslation("common");
  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expandedIds.has(item.id);
  const isChecked = selectedIds.includes(item.id);

  // Check if all children are selected (for indeterminate state)
  const childrenState = useMemo(() => {
    if (!hasChildren) return { allSelected: false, someSelected: false };

    const allChildIds = getAllChildIds(item);
    const selectedChildIds = allChildIds.filter((id) => selectedIds.includes(id));

    return {
      allSelected: selectedChildIds.length === allChildIds.length && allChildIds.length > 0,
      someSelected: selectedChildIds.length > 0 && selectedChildIds.length < allChildIds.length,
    };
  }, [item, selectedIds, hasChildren]);

  const indeterminate = cascadeMode === "both" ? childrenState.someSelected && !isChecked : false;
  const isCheckedDisplay =
    cascadeMode === "both" ? isChecked || childrenState.allSelected : isChecked;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        {/* Checkbox */}
        <ACheckbox
          id={`tree-item-${item.id}`}
          label={item.label}
          checked={isCheckedDisplay}
          // @ts-expect-error - indeterminate is a valid prop but not in the type
          indeterminate={indeterminate}
          disabled={disabled}
          onCheckedChange={(checked) => onChangeSelection(item.id, checked === true)}
          className="flex-1"
        />

        {/* Expand/Collapse Icon */}
        {hasChildren ? (
          <button
            type="button"
            onClick={() => onToggleExpand(item.id)}
            className="shrink-0 cursor-pointer text-muted-foreground hover:text-foreground transition-colors p-1"
            aria-label={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
        ) : (
          <div className="size-6 shrink-0" />
        )}
      </div>

      {/* Render children if expanded */}
      {hasChildren && isExpanded && (
        <div className="mt-2 ml-6 flex flex-col gap-1">
          {/* サブ label with horizontal line */}
          <div className="flex items-center gap-1">
            <span className="text-sm text-muted-foreground">{t("checkboxTree.sub")}</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <div className="ml-9">
            {item.children!.map((child) => (
              <ACheckboxTreeItem
                key={child.id}
                item={child}
                level={level + 1}
                selectedIds={selectedIds}
                expandedIds={expandedIds}
                onToggleExpand={onToggleExpand}
                onChangeSelection={onChangeSelection}
                disabled={disabled}
                cascadeMode={cascadeMode}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to get all child IDs recursively
function getAllChildIds(item: { id: string; children?: any[] }): string[] {
  if (!item.children) return [];

  const ids: string[] = [];
  for (const child of item.children) {
    ids.push(child.id);
    if (child.children) {
      ids.push(...getAllChildIds(child));
    }
  }
  return ids;
}

// Helper function to get all descendant IDs including the item itself
function getAllDescendantIds(item: { id: string; children?: any[] }): string[] {
  return [item.id, ...getAllChildIds(item)];
}

// Main component
export const ACheckboxTree: React.FC<ACheckboxTreeProps> = ({
  items,
  value = [],
  onChange,
  className,
  disabled,
  cascadeMode = "both",
}) => {
  // Manage expanded state
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  const handleToggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleChangeSelection = (id: string, checked: boolean) => {
    if (!onChange) return;

    // Find the item
    const findItem = (items: any[], targetId: string): any | null => {
      for (const item of items) {
        if (item.id === targetId) return item;
        if (item.children) {
          const found = findItem(item.children, targetId);
          if (found) return found;
        }
      }
      return null;
    };

    const item = findItem(items, id);
    if (!item) return;

    // Get all IDs affected by this change (item + all descendants)
    const affectedIds = getAllDescendantIds(item);

    let newSelectedIds: string[];
    if (checked) {
      // Add all affected IDs
      newSelectedIds = Array.from(new Set([...value, ...affectedIds]));
    } else {
      // Remove all affected IDs
      newSelectedIds = value.filter((selectedId) => !affectedIds.includes(selectedId));
    }

    onChange(newSelectedIds);
  };

  return (
    <div className={cn("flex flex-col gap-[10px]", className)}>
      {items.map((item) => (
        <ACheckboxTreeItem
          key={item.id}
          item={item}
          level={0}
          selectedIds={value}
          expandedIds={expandedIds}
          onToggleExpand={handleToggleExpand}
          onChangeSelection={handleChangeSelection}
          disabled={disabled}
          cascadeMode={cascadeMode}
        />
      ))}
    </div>
  );
};
