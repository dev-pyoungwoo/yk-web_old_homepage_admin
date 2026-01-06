import { useState } from "react";
import Button from "@/components/buttons/Button";

export type RadioTabsProps = {
  datas: {
    id: string;
    range: string;
  }[];
  onClick?: (currentRange: string) => void;
  className?: string;
  textStyle?: string;
};

const RadioTabs = ({
  datas,
  className,
  onClick,
  textStyle,
}: RadioTabsProps) => {
  const [selected, setSelected] = useState<string | null>(null);
  const handleClick = (range: string) => {
    if (onClick) {
      setSelected(range);
      onClick(range);
    }
  };

  return (
    <div className={`flex gap-[0.5rem] text-center`}>
      {datas?.map((item) => (
        <Button
          key={item.id}
          className={`border-solid border-gray-300 border-[0.1rem] py-[0.3rem] rounded-[2rem] h-[2.8rem] w-[6.1rem] 
             bg-white active:opacity-80 ${className}
             ${selected === item.range ? "border-primary-500" : "hover:bg-gray-300"}
            `}
          size=""
          textStyles={`text-gray-800 text-body4-regular ${textStyle}
            ${selected === item.range ? "text-primary-500" : ""}
          `}
          handleClick={() => handleClick(item.range)}
          title={item.id}
        />
      ))}
    </div>
  );
};

export default RadioTabs;
