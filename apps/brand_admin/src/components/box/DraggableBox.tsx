"use client";

import { Portal } from "@radix-ui/react-portal";
import React, {
  ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

interface DraggableBoxProps {
  children: ReactNode;
  x?: number;
  y?: number;
}

const DraggableBox = ({ children, x, y }: DraggableBoxProps) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({
    x: x ?? 0,
    y: y ?? 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
  const [isMount, setIsMount] = useState(false);

  useEffect(() => {
    if (x == null && y == null && isMount) {
      const centerPos = getCenterPosition(modalRef.current);
      if (centerPos) {
        setPosition(centerPos);
      }
    }
  }, [x, y, isMount]);

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if ("value" in event.target || "value" in event.currentTarget) return;
    setIsDragging(true); // 드래그 활성화
    setStartPoint({
      x: event.clientX - position.x,
      y: event.clientY - position.y,
    });
    event.preventDefault(); // 기본 동작 방지
  };

  const handleMouseMove = useCallback(
    (event: MouseEvent) => {
      if (!isDragging) return; // 드래그가 활성화되지 않았다면 종료

      const newX = event.clientX - startPoint.x;
      const newY = event.clientY - startPoint.y;
      setPosition({ x: newX, y: newY });
    },
    [isDragging, startPoint.x, startPoint.y]
  );

  const handleMouseUp = () => setIsDragging(false);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    } else {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, handleMouseMove]);

  return (
    <Portal>
      <div
        style={{
          position: "absolute",
          left: `${position.x}px`,
          top: `${position.y}px`,
        }}
        className={`hover:cursor-move`}
        onMouseDown={handleMouseDown}
        ref={(node) => {
          modalRef.current = node;
          setIsMount(true);
        }}>
        {children}
      </div>
    </Portal>
  );
};

export default DraggableBox;

const getCenterPosition = (modalRef: HTMLDivElement | null) => {
  if (!modalRef) return;

  // 현재 뷰포트의 크기
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;

  // 모달의 크기 (예상 크기)
  const modalWidth = modalRef.offsetWidth; // 45rem
  const modalHeight = modalRef.offsetHeight; // 예상 높이

  // 화면 중앙 좌표 계산
  const centerX = (viewportWidth - modalWidth) / 2;
  const centerY = (viewportHeight - modalHeight) / 2;

  return { x: centerX, y: centerY };
};
