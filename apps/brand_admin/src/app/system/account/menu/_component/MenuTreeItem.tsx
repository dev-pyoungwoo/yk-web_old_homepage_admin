"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FileText,
  Edit2,
  Trash2,
  FolderPlus,
  FilePlus,
} from "lucide-react";
import { MenuTreeItemProps } from "../_types";

export const MenuTreeItem: React.FC<MenuTreeItemProps> = ({
  item,
  level,
  onEdit,
  onDelete,
  onAddFolder,
  onAddMenuItem,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = item.children && item.children.length > 0;
  const isFolder = item.directory;

  return (
    <div className="select-none">
      {/* 메뉴 아이템 */}
      <div
        className="flex items-center gap-2 py-2 px-3 hover:bg-gray-50 rounded-lg group transition-colors"
        style={{ paddingLeft: `${level * 24 + 12}px` }}>
        {/* 확장/접기 버튼 */}
        {hasChildren ? (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1 hover:bg-gray-200 rounded transition-colors">
            {isExpanded ? (
              <ChevronDown size={16} className="text-gray-600" />
            ) : (
              <ChevronRight size={16} className="text-gray-600" />
            )}
          </button>
        ) : (
          <span className="w-6" />
        )}

        {/* 아이콘 */}
        <span className="flex-shrink-0">
          {isFolder ? (
            <Folder size={18} className="text-blue-500" />
          ) : (
            <FileText size={18} className="text-green-500" />
          )}
        </span>

        {/* 메뉴 이름 */}
        <span className="flex-1 text-sm font-medium text-gray-700">
          {item.name}
          {item.menu && (
            <span className="ml-2 text-xs text-gray-500">
              ({item.menu.urlSlug})
            </span>
          )}
        </span>

        {/* 액션 버튼들 */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isFolder && (
            <>
              <button
                onClick={() => onAddFolder(item.id)}
                className="p-1.5 hover:bg-blue-100 rounded text-blue-600 transition-colors"
                title="하위 폴더 추가">
                <FolderPlus size={16} />
              </button>
              <button
                onClick={() => onAddMenuItem(item.id)}
                className="p-1.5 hover:bg-green-100 rounded text-green-600 transition-colors"
                title="메뉴 추가">
                <FilePlus size={16} />
              </button>
            </>
          )}
          <button
            onClick={() => onEdit(item)}
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600 transition-colors"
            title="수정">
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => onDelete(item)}
            className="p-1.5 hover:bg-red-100 rounded text-red-600 transition-colors"
            title="삭제">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* 자식 노드들 */}
      {hasChildren && isExpanded && (
        <div>
          {item.children!.map((child) => (
            <MenuTreeItem
              key={child.id}
              item={child}
              level={level + 1}
              onEdit={onEdit}
              onDelete={onDelete}
              onAddFolder={onAddFolder}
              onAddMenuItem={onAddMenuItem}
            />
          ))}
        </div>
      )}
    </div>
  );
};
