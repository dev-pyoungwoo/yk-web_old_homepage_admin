import React from "react";

interface TitleBoxProps {
  title?: string;
  children?: React.ReactNode;
}

const TitleBox = ({ title, children }: TitleBoxProps) => {
  return (
    <div
      className={`min-h-[7.6rem] border-b-[0.1rem] border-solid border-primary-600`}>
      <div className={`flex gap-[2rem] items-center`}>
        <h1 className={"font-bold text-xl text-gray-800 md:text-heading1"}>
          {title}
        </h1>
        {children}
      </div>
    </div>
  );
};

export default TitleBox;
