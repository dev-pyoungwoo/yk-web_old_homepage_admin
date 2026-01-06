"use client";

import DraggableBox from "@/components/box/DraggableBox";
import { X } from "lucide-react";
import React, { useEffect } from "react";

interface CloseableModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  closeOnOverlayClick?: boolean;
  titleStyle: string;
  width?: number;
}

const CloseableModal = ({
  isOpen,
  onClose,
  title,
  children,
  titleStyle,
  width = 450,
}: CloseableModalProps) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <DraggableBox>
      <div
        className="bottom-[3rem] left-full transform -translate-x-[-0.4rem] translate-y-[2rem] flex items-center justify-center"
        style={{ width }}>
        <div
          className="w-full max-w-[45rem] bg-white rounded-xl shadow-[0_0_10px_rgba(0,0,0,0.15)]"
          style={{ maxWidth: width }}
          onClick={(e) => e.stopPropagation()}>
          <div className="h-[7.4rem] flex justify-between items-center w-full border-b-[0.1rem] border-solid border-gray-100 px-[4rem] py-[2rem]">
            <h2 className={titleStyle}>{title}</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-200 transition">
              <X className="w-[2.4rem] h-[2.4rem]" />
            </button>
          </div>
          <div className="py-[3rem] px-[4rem]">{children}</div>
        </div>
      </div>
    </DraggableBox>
  );
};

export { CloseableModal };
