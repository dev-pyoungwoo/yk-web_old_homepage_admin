import { clsx } from "clsx";
import React from "react";
import { SearchInput } from "./components/SearchInput";
import { SelectedItems } from "./components/SelectedItems";
import { TreeItem } from "./components/TreeItem";
import { TreeSelectProvider } from "./context/TreeSelectContext";
import { useTreeSelect } from "./hooks/useTreeSelect";
import { TreeSelectProps } from "./types";

export const TreeSelect: React.FC<TreeSelectProps> = ({
  items,
  value,
  onChange,
  multiple = false,
  className,
  placeholder = "항목을 선택하세요",
  defaultExpanded = false,
  maxHeight = 300,
  defaultValue = [],
  allowParentSelection = true,
  name,
  disabled,
}) => {
  const {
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
  } = useTreeSelect({
    items,
    value,
    onChange,
    multiple,
    defaultExpanded,
    defaultValue,
    allowParentSelection,
  });

  const contextValue = {
    items,
    selectedItems,
    expandedItems,
    searchTerm,
    multiple,
    allowParentSelection,
    maxHeight,
    toggleExpand,
    toggleSelect,
    removeItem,
    clearAll,
    setSearchTerm,
    isOpen,
    setIsOpen,
    areAllChildrenSelected,
    isAnyChildSelected,
  };

  return (
    <TreeSelectProvider value={contextValue}>
      <div
        className={clsx("relative w-full text-body4-regular", className)}
        ref={containerRef}>
        {/* 선택 영역 */}
        <div
          className={clsx(
            "w-full min-h-12 common-border rounded-lg flex flex-wrap gap-2 cursor-pointer bg-white",
            isOpen ? "border-blue-500 ring-1 ring-blue-500" : "border-gray-300",
            disabled && "opacity-50 cursor-not-allowed"
          )}
          onClick={() => !disabled && setIsOpen(!isOpen)}>
          <SelectedItems placeholder={placeholder} />
        </div>

        {/* 드롭다운 메뉴 */}
        {isOpen && !disabled && (
          <div className="absolute z-10 mt-1 w-full bg-white text-gray-900 border border-gray-300 rounded-lg shadow-lg">
            <SearchInput />
            <div
              className="overflow-y-auto p-2 text-gray-900 bg-white"
              style={{ maxHeight: `${maxHeight}px` }}>
              {filteredItems.length === 0 ? (
                <div className="p-4 text-center text-gray-500 text-base">
                  검색 결과가 없습니다
                </div>
              ) : (
                filteredItems.map((item) => (
                  <TreeItem key={item.id} item={item} />
                ))
              )}
            </div>
          </div>
        )}

        {/* 숨겨진 input (form 라이브러리 호환용) */}
        {name && (
          <input
            type="hidden"
            name={name}
            value={selectedItems.map((item) => item.id).join(",")}
          />
        )}
      </div>
    </TreeSelectProvider>
  );
};
