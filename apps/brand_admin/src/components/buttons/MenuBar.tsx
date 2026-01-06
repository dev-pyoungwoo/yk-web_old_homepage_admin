import { useState } from "react";
import Button from "@/components/buttons/Button";

type MenuBarProps = {
  data: {
    name: string;
  }[];
  onClick?: (currentMenu: string) => void;
  className?: string;
};

const MenuBar = ({ data, onClick, className }: MenuBarProps) => {
  const [selected, setSelected] = useState<number | null>(null);
  const handleClick = (menu: string, index: number) => {
    if (onClick) {
      setSelected(index);
      onClick(menu);
    }
  };

  return (
    <div
      className={`
                grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] h-[6.5rem] w-[68rem]
                rounded-[5rem] bg-gray-50 text-gray-800 text-body3 justify-items-center items-center
                px-[2rem] py-[1rem] gap-[1rem] ${className}
            `}>
      {data.map((menu, index) => (
        <Button
          key={menu.name}
          className={`
                      w-full py-[1rem] [&]:rounded-[5rem] transition-all
                      ${selected === index ? "bg-primary-600 text-white hover:opacity-80" : "hover:bg-gray-100"}
                    `}
          handleClick={() => handleClick(menu.name, index)}
          title={menu.name}
        />
      ))}
    </div>
  );
};

export default MenuBar;
