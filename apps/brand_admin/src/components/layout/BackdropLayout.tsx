"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";

type BackdropLayoutProps = {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
  backdropClassName?: string;
  closeOnBackdropClick?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
};

const BackdropLayout = ({
  children,
  isOpen,
  onClose,
  className,
  backdropClassName,
  closeOnBackdropClick = true,
  closeOnEscape = true,
  showCloseButton = true,
  maxWidth = "lg",
}: BackdropLayoutProps) => {
  const contentRef = useRef<HTMLDivElement>(null);

  // ESC 키로 닫기
  useEffect(() => {
    if (!closeOnEscape || !isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [closeOnEscape, isOpen, onClose]);

  // Body 스크롤 방지
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // 백드롭 클릭 핸들러
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      closeOnBackdropClick &&
      contentRef.current &&
      !contentRef.current.contains(e.target as Node)
    ) {
      onClose();
    }
  };

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
    "2xl": "max-w-2xl",
    full: "max-w-full",
  };

  if (!isOpen) return null;

  return (
    <div
      className={clsx(
        "fixed inset-0 z-50 flex items-center justify-center p-4",
        "bg-black/50 backdrop-blur-sm",
        "animate-in fade-in duration-200",
        backdropClassName
      )}
      onClick={handleBackdropClick}>
      <div
        ref={contentRef}
        className={clsx(
          "relative w-full rounded-xl bg-white shadow-2xl",
          "animate-in zoom-in-95 duration-200",
          maxWidthClasses[maxWidth],
          className
        )}>
        {/* Close Button */}
        {showCloseButton && (
          <button
            onClick={onClose}
            className={clsx(
              "absolute top-4 right-4 z-10",
              "w-8 h-8 rounded-full",
              "flex items-center justify-center",
              "bg-gray-100 hover:bg-gray-200",
              "text-gray-600 hover:text-gray-800",
              "transition-colors duration-200",
              "focus:outline-none focus:ring-2 focus:ring-primary-500"
            )}
            aria-label="닫기">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}

        {/* Content */}
        <div className="relative">{children}</div>
      </div>
    </div>
  );
};

export default BackdropLayout;
