import { X } from "lucide-react";
import React from "react";
import { useTreeSelectContext } from "../context/TreeSelectContext";
import { TreeItem } from "../types";

interface SelectedItemsProps {
  placeholder?: string;
}

export const SelectedItems: React.FC<SelectedItemsProps> = ({
  placeholder = "항목을 선택하세요",
}) => {
  const { selectedItems, multiple, removeItem, clearAll, items } =
    useTreeSelectContext();

  // 부모 항목 이름 찾기
  const findParentName = (item: TreeItem): string | null => {
    const findParent = (
      items: TreeItem[],
      targetId: number
    ): TreeItem | null => {
      for (const currentItem of items) {
        if (
          currentItem.children &&
          currentItem.children.some((child) => child.id === targetId)
        ) {
          return currentItem;
        }

        if (currentItem.children) {
          const foundParent = findParent(currentItem.children, targetId);
          if (foundParent) {
            return foundParent;
          }
        }
      }

      return null;
    };

    const parent = findParent(items, item.id);
    return parent ? parent.name + " > " : null;
  };

  return (
    <div className="flex flex-wrap gap-2 w-full">
      {selectedItems.length === 0 ? (
        <div className="text-gray-500">{placeholder}</div>
      ) : (
        <>
          {selectedItems.map((item) => {
            const parentName = findParentName(item);

            return (
              <div
                key={item.id}
                className="flex items-center bg-blue-100 text-blue-800 px-3 py-1.5 rounded">
                {parentName && (
                  <span className="text-blue-600 mr-1">{parentName}</span>
                )}
                <span className="truncate max-w-[200px]">{item.name}</span>
                {!item.disabled && (
                  <button
                    className="ml-2 text-blue-600 hover:text-blue-800 flex items-center justify-center"
                    onClick={(e) => removeItem(item, e)}>
                    <X size={18} />
                  </button>
                )}
              </div>
            );
          })}

          {multiple && selectedItems.length > 0 && (
            <button
              className="ml-auto text-gray-500 hover:text-gray-700"
              onClick={clearAll}>
              모두 지우기
            </button>
          )}
        </>
      )}
    </div>
  );
};
