import { useEffect, useRef, useState } from "react";
import { TreeItem, TreeSelectProps } from "../types";
import { useTreeSearch } from "./useTreeSearch";

export const useTreeSelect = ({
  items,
  value,
  onChange,
  multiple = false,
  defaultExpanded = false,
  defaultValue = [],
  //   allowParentSelection = true,
}: TreeSelectProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<TreeItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    searchTerm,

    setSearchTerm,
    filteredItems,
    expandedItems,
    setExpandedItems,
  } = useTreeSearch(items);

  // 초기 확장 상태 설정
  useEffect(() => {
    if (defaultExpanded) {
      const expanded: Record<string, boolean> = {};
      const expandAll = (items: TreeItem[]) => {
        items.forEach((item) => {
          expanded[item.id] = true;
          if (item.children) {
            expandAll(item.children);
          }
        });
      };
      expandAll(items);
      setExpandedItems(expanded);
    }
  }, [items, defaultExpanded, setExpandedItems]);

  // 기본값 설정
  useEffect(() => {
    if (defaultValue.length > 0) {
      const selected: TreeItem[] = [];
      const findSelected = (items: TreeItem[], ids: number[]) => {
        items.forEach((item) => {
          if (ids.includes(item.id)) {
            selected.push(item);
          }
          if (item.children) {
            findSelected(item.children, ids);
          }
        });
      };
      findSelected(items, defaultValue);
      setSelectedItems(selected);
    }
  }, [items, defaultValue]);

  // 외부 클릭 감지
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // value prop이 변경될 때 selectedItems 업데이트
  useEffect(() => {
    if (value) {
      setSelectedItems(value);
    }
  }, [value]);

  // 선택 가능한 자식 항목 가져오기
  const getAllSelectableChildren = (item: TreeItem): TreeItem[] => {
    if (!item.children || item.children.length === 0) {
      return [];
    }

    return [
      ...item.children.filter((child) => !child.disabled),
      ...item.children.flatMap((child) =>
        child.disabled ? [] : getAllSelectableChildren(child)
      ),
    ];
  };

  // 모든 자식 항목 가져오기
  const getAllChildren = (item: TreeItem): TreeItem[] => {
    if (!item.children || item.children.length === 0) {
      return [];
    }

    return [
      ...item.children,
      ...item.children.flatMap((child) => getAllChildren(child)),
    ];
  };

  // 부모와 관련된 모든 자식이 선택되었는지 확인
  const areAllChildrenSelected = (item: TreeItem): boolean => {
    if (!item.children || item.children.length === 0) {
      return true;
    }

    const selectableChildren = item.children.filter((child) => !child.disabled);
    if (selectableChildren.length === 0) return true;

    return selectableChildren.every((child) => {
      const isChildSelected = selectedItems.some(
        (selected) => selected.id === child.id
      );
      const areSubChildrenSelected = areAllChildrenSelected(child);

      return isChildSelected && areSubChildrenSelected;
    });
  };

  // 부모의 모든 자식 중 하나라도 선택되었는지 확인
  const isAnyChildSelected = (item: TreeItem): boolean => {
    if (!item.children || item.children.length === 0) {
      return false;
    }

    return item.children.some(
      (child) =>
        selectedItems.some((selected) => selected.id === child.id) ||
        isAnyChildSelected(child)
    );
  };

  // 아이템 토글 핸들러
  const toggleExpand = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // 아이템 선택 핸들러
  const toggleSelect = (item: TreeItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.disabled) return;

    if (!multiple) {
      // 단일 선택 모드
      if (item.children && item.children.length > 0) {
        return; // 부모 항목은 선택 불가능
      }
      setSelectedItems([item]);
      onChange([item.id]);
      setIsOpen(false);
      return;
    }

    // 다중 선택 모드 (기존 로직)
    let newSelected: TreeItem[];
    const isItemSelected = selectedItems.some((i) => i.id === item.id);

    if (isItemSelected) {
      const allChildren = getAllChildren(item);
      const childrenToRemove = allChildren
        .filter((child) => !child.disabled)
        .map((child) => child.id);
      childrenToRemove.push(item.id);

      newSelected = selectedItems.filter(
        (i) => !childrenToRemove.includes(i.id)
      );
    } else {
      const selectableChildren = getAllSelectableChildren(item);
      const existingIds = new Set(selectedItems.map((i) => i.id));
      const newItems = [item, ...selectableChildren].filter(
        (i) => !existingIds.has(i.id)
      );

      newSelected = [...selectedItems, ...newItems];

      if (item.children && item.children.length > 0) {
        setExpandedItems((prev) => ({
          ...prev,
          [item.id]: true,
        }));
      }
    }

    setSelectedItems(newSelected);
    onChange(
      newSelected
        .filter((item) => !item.children || item.children.length < 1)
        .map((item) => item.id)
    );
  };

  // 선택된 아이템 제거 핸들러
  const removeItem = (item: TreeItem, e: React.MouseEvent) => {
    e.stopPropagation();

    if (item.disabled) return;

    const allChildren = getAllChildren(item);
    const idsToRemove = new Set([
      item.id,
      ...allChildren
        .filter((child) => !child.disabled)
        .map((child) => child.id),
    ]);

    const newSelected = selectedItems.filter((i) => !idsToRemove.has(i.id));
    setSelectedItems(newSelected);
    onChange(
      newSelected
        .filter((item) => !item.children || item.children.length < 1)
        .map((item) => item.id)
    );
  };

  // 모든 선택 삭제
  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    const disabledSelected = selectedItems.filter((item) => item.disabled);
    setSelectedItems(disabledSelected);
    onChange(
      disabledSelected
        .filter((item) => !item.children || item.children.length < 1)
        .map((item) => item.id)
    );
  };

  return {
    isOpen,
    setIsOpen,
    selectedItems,
    filteredItems,
    expandedItems,
    searchTerm,
    setSearchTerm,
    containerRef,
    toggleExpand,
    toggleSelect,
    removeItem,
    clearAll,
    areAllChildrenSelected,
    isAnyChildSelected,
  };
};
