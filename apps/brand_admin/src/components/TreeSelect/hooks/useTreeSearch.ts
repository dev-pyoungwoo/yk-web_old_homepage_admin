import { useEffect, useState } from "react";
import { TreeItem } from "../types";

export const useTreeSearch = (items: TreeItem[]) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredItems, setFilteredItems] = useState<TreeItem[]>(items);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
    {}
  );

  useEffect(() => {
    if (!searchTerm) {
      setFilteredItems(items);
      return;
    }

    const searchLower = searchTerm.toLowerCase();

    const filterItems = (items: TreeItem[]): TreeItem[] => {
      return items
        .map((item) => {
          const nameMatch = item.name.toLowerCase().includes(searchLower);

          let filteredChildren: TreeItem[] | undefined;
          if (item.children && item.children.length > 0) {
            filteredChildren = filterItems(item.children);
          }

          if (nameMatch || (filteredChildren && filteredChildren.length > 0)) {
            return {
              ...item,
              children: filteredChildren,
            };
          }

          return null;
        })
        .filter((item): boolean => item !== null) as TreeItem[];
    };

    setFilteredItems(filterItems(items));

    // 검색 시 일치하는 항목의 부모를 모두 확장
    const newExpanded = { ...expandedItems };
    const expandParents = (items: TreeItem[], parentMatches: boolean) => {
      items.forEach((item) => {
        const nameMatch = item.name.toLowerCase().includes(searchLower);

        if (parentMatches || nameMatch) {
          newExpanded[item.id] = true;
        }

        if (item.children) {
          expandParents(item.children, parentMatches || nameMatch);
        }
      });
    };

    expandParents(items, false);
    setExpandedItems(newExpanded);
  }, [searchTerm, items]);

  return {
    searchTerm,
    setSearchTerm,
    filteredItems,
    expandedItems,
    setExpandedItems,
  };
};
