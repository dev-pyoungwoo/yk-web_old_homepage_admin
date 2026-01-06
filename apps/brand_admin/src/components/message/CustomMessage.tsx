"use client";
import { ReactNode } from "react";

const centerCss = `flex justify-center items-center whitespace-pre-line leading-[2.5rem] text-center`;

interface CustomMessageProps {
  message: string;
  title?: string;
  show?: boolean;
  children?: ReactNode;
  onChange: (show: boolean) => void;
}

const CustomMessage = ({
  message,
  title,
  show,
  children,
  onChange,
}: CustomMessageProps) => {
  return (
    <div
      className={`fixed z-50 flex flex-col justify-between gap-[1rem] rounded
      min-w-[50rem]      
      top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] 
      transition-all duration-500 bg-white
      text-label2-regular 
      ${show ? "visible opacity-100" : "opacity-0 invisible"}`}
      style={{ boxShadow: "0 0 10px 5px rgba(0,0,0,0.2)" }}>
      <div className={`h-[6.4rem] flex items-center justify-between px-[4rem]`}>
        <p>{title}</p>
        <button
          className={`w-[2.4rem] h-[2.4rem] text-label4-medium`}
          onClick={() => onChange(false)}>
          X
        </button>
      </div>
      <p className={`min-h-[8.2rem] px-[5rem] ${centerCss}`}>{message}</p>
      <div className={`h-[8.6rem] gap-[1rem] ${centerCss}`}>{children}</div>
    </div>
  );
};

export default CustomMessage;
