import { useEffect, useRef, useState } from "react";

export const useResizableHeight = (initial = 100) => {
  const [height, setHeight] = useState(initial);
  const resizeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const startDrag = (e: MouseEvent) => {
      e.preventDefault();
      const startY = e.clientY;
      const startH = height;

      const onMove = (ev: MouseEvent) =>
        setHeight(Math.max(80, startH + (ev.clientY - startY)));
      const onUp = () => {
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
      };

      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    };

    resizeRef.current?.addEventListener("mousedown", startDrag);
    return () => resizeRef.current?.removeEventListener("mousedown", startDrag);
  }, [height]);

  return { height, resizeRef };
};
