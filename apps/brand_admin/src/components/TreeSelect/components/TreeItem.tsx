import { clsx } from "clsx";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import React from "react";
import { useTreeSelectContext } from "../context/TreeSelectContext";
import { TreeItem as TreeItemType } from "../types";

interface TreeItemProps {
  item: TreeItemType;
  level?: number;
}

export const TreeItem: React.FC<TreeItemProps> = ({ item, level = 0 }) => {
  const {
    selectedItems,
    expandedItems,
    multiple,
    toggleExpand,
    toggleSelect,
    areAllChildrenSelected,
    isAnyChildSelected,
  } = useTreeSelectContext();

  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expandedItems[item.id];
  const isSelected = selectedItems.some((i) => i.id === item.id);
  const hasAnyChildSelected = isAnyChildSelected(item);
  const allChildrenSelected = areAllChildrenSelected(item);

  const parentCheckState = hasChildren
    ? allChildrenSelected
      ? "checked"
      : hasAnyChildSelected
        ? "indeterminate"
        : "unchecked"
    : isSelected
      ? "checked"
      : "unchecked";

  const handleItemClick = (e: React.MouseEvent) => {
    if (!item.disabled) {
      toggleSelect(item, e);
    }
  };

  const handleExpandClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleExpand(item.id, e);
  };

  return (
    <div className="select-none">
      <div
        className={clsx(
          "flex items-center py-3 px-3 hover:bg-gray-100 rounded cursor-pointer",
          isSelected && "bg-blue-50 hover:bg-blue-100",
          item.disabled && "opacity-50 cursor-not-allowed"
        )}
        style={{ paddingLeft: `${level * 20 + 12}px` }}
        onClick={handleItemClick} // 행 전체 클릭 시 토글
      >
        {hasChildren && (
          <span
            className="mr-2 p-1 hover:bg-gray-200 rounded"
            onClick={handleExpandClick} // 확장/축소 버튼 클릭
          >
            {isExpanded ? (
              <ChevronDown size={22} className="text-gray-700" />
            ) : (
              <ChevronRight size={22} className="text-gray-700" />
            )}
          </span>
        )}

        {!hasChildren && <span className="w-9" />}

        <span className="w-6 h-6 flex items-center justify-center mr-3">
          {multiple ? (
            <span
              className={clsx(
                "w-5 h-5 border rounded flex items-center justify-center",
                parentCheckState === "checked"
                  ? "border-blue-500 bg-blue-500 text-white"
                  : parentCheckState === "indeterminate"
                    ? "border-blue-500 bg-blue-100 text-blue-500"
                    : "border-gray-300"
              )}
              onClick={(e) => e.stopPropagation()} // 체크박스 클릭 시 이벤트 전파 방지
            >
              {parentCheckState === "checked" && <Check size={18} />}
              {parentCheckState === "indeterminate" && (
                <div className="w-2.5 h-2.5 bg-blue-500 rounded-sm" />
              )}
            </span>
          ) : (
            <span
              className={clsx(
                "w-5 h-5 rounded-full border flex items-center justify-center",
                isSelected ? "border-blue-500 bg-blue-500" : "border-gray-300"
              )}>
              {isSelected && (
                <span className="w-2.5 h-2.5 rounded-full bg-white" />
              )}
            </span>
          )}
        </span>

        <span
          className={clsx("truncate flex-1", item.disabled && "text-gray-400")}>
          {item.name}
        </span>
      </div>

      {hasChildren && isExpanded && (
        <div>
          {item.children!.map((child) => (
            <TreeItem key={child.id} item={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};
