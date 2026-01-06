import React from "react";

export interface TreeItem {
  id: number;
  name: string;
  children?: TreeItem[];
  disabled?: boolean;
}

export interface TreeSelectProps {
  items: TreeItem[];
  value?: TreeItem[];
  onChange: (selectedItems: number[]) => void;
  multiple?: boolean;
  className?: string;
  placeholder?: string;
  defaultExpanded?: boolean;
  maxHeight?: number;
  defaultValue?: number[];
  allowParentSelection?: boolean;
  name?: string;
  disabled?: boolean;
}

export interface TreeSelectContextType {
  items: TreeItem[];
  selectedItems: TreeItem[];
  expandedItems: Record<string, boolean>;
  searchTerm: string;
  multiple: boolean;
  allowParentSelection: boolean;
  maxHeight: number;
  toggleExpand: (id: number, e: React.MouseEvent) => void;
  toggleSelect: (item: TreeItem, e: React.MouseEvent) => void;
  removeItem: (item: TreeItem, e: React.MouseEvent) => void;
  clearAll: (e: React.MouseEvent) => void;
  setSearchTerm: (term: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  areAllChildrenSelected: (item: TreeItem) => boolean;
  isAnyChildSelected: (item: TreeItem) => boolean;
}
