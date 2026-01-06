import { useEffect, useState } from "react";
import clsx from "clsx";

export type AnimatedBarProps = {
  className?: string;
  data: number;
};

const AnimatedBar = ({ data, className }: AnimatedBarProps) => {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setWidth(data);
    }, 100);
    return () => clearTimeout(timer);
  }, [data]);

  return (
    <div
      className={clsx(
        "h-[2.5rem] rounded-md transition-all duration-700",
        className
      )}
      style={{ width: `${width}%`, minWidth: "5px" }}></div>
  );
};

export default AnimatedBar;
