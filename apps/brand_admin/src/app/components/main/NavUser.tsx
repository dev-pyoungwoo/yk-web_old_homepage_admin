import { IconMinusVertical, IconUser } from "@tabler/icons-react";
import Button from "@/components/buttons/Button";
import * as React from "react";
import { cn } from "@/lib/utils";

type NavUserProps = {
  className?: string;
  name: string;
};

const NavUser = ({ className, name }: NavUserProps) => {
  return (
    <div
      className={
        cn(
          "hidden sm:flex gap-[20px] ml-auto items-center",
          className
        ) as string
      }>
      <div className="ml-auto flex items-center gap-[4px]">
        <IconUser size={24} className="text-gray-600" />
        <span className="text-body3-regular text-gray-600">{name} 관리자</span>
      </div>
      <IconMinusVertical
        size="24px"
        strokeWidth="1px"
        className="text-gray-300"
      />
      <Button
        title={"로그아웃"}
        size=""
        className={
          "border-[1px] md:w-[8.2rem] md:h-[3.5rem] border-gray-300 hover:bg-gray-200 rounded-[0.5rem]"
        }
        textStyles={"text-body3-regular text-gray-600"}
      />
    </div>
  );
};

export default NavUser;
