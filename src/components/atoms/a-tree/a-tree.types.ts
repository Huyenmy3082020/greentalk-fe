export type ATreeItem = {
  id: string;
  label: React.ReactNode;
  defaultOpen?: boolean;
  children?: ATreeItem[];
};

export type ATreeProps = {
  items: ATreeItem[];
  className?: string;
};
