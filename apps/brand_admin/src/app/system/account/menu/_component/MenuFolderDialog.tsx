"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { NormalButton } from "@/components/buttons";
import { AuthMenu } from "../_api/authMenuApi";

type MenuFolderDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; orderNumber: number }) => void;
  parentId: number | null;
  editItem?: AuthMenu;
};

export const MenuFolderDialog: React.FC<MenuFolderDialogProps> = ({
  isOpen,
  onClose,
  onSubmit,
  parentId,
  editItem,
}) => {
  const [name, setName] = useState("");
  const [orderNumber, setOrderNumber] = useState(0);

  useEffect(() => {
    if (editItem) {
      setName(editItem.name);
      setOrderNumber(editItem.orderNumber);
    } else {
      setName("");
      setOrderNumber(0);
    }
  }, [editItem, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("폴더 이름을 입력해주세요.");
      return;
    }
    onSubmit({ name, orderNumber });
    handleClose();
  };

  const handleClose = () => {
    setName("");
    setOrderNumber(0);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            {editItem ? "폴더 수정" : "폴더 생성"}
          </h2>
          <button
            onClick={handleClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* 내용 */}
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                폴더 이름 <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="폴더 이름을 입력하세요"
                className="w-full"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                정렬 순서
              </label>
              <Input
                type="number"
                value={orderNumber}
                onChange={(e) => setOrderNumber(Number(e.target.value))}
                placeholder="0"
                className="w-full"
                min="0"
              />
              <p className="text-xs text-gray-500 mt-1">
                작은 숫자가 먼저 표시됩니다.
              </p>
            </div>
          </div>

          {/* 푸터 */}
          <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-gray-200">
            <NormalButton
              type="button"
              onClick={handleClose}
              size="md"
              title="취소"
              className="bg-gray-100 text-gray-700 hover:bg-gray-200"
            />
            <NormalButton
              type="submit"
              size="md"
              title={editItem ? "수정" : "생성"}
              className="bg-blue-600 text-white hover:bg-blue-700"
              onClick={handleSubmit}
            />
          </div>
        </form>
      </div>
    </div>
  );
};
