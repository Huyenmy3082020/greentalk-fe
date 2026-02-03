export interface CheckboxTreeItem {
  id: string;
  label: string;
  children?: CheckboxTreeItem[];
}

export interface ACheckboxTreeProps {
  /**
   * Hierarchical tree data
   */
  items: CheckboxTreeItem[];

  /**
   * Array of selected item IDs
   */
  value?: string[];

  /**
   * Callback when selection changes
   */
  onChange?: (selectedIds: string[]) => void;

  /**
   * Additional class names
   */
  className?: string;

  /**
   * Disable all checkboxes
   */
  disabled?: boolean;

  /**
   * Selection cascade mode:
   * - 'both': Selecting parent affects children AND selecting all children affects parent (default)
   * - 'parentToChild': Only selecting parent affects children, children don't affect parent checkbox state
   */
  cascadeMode?: "both" | "parentToChild";
}

export interface ACheckboxTreeItemProps {
  item: CheckboxTreeItem;
  level: number;
  selectedIds: string[];
  expandedIds: Set<string>;
  onToggleExpand: (id: string) => void;
  onChangeSelection: (id: string, checked: boolean) => void;
  disabled?: boolean;
  cascadeMode?: "both" | "parentToChild";
}
