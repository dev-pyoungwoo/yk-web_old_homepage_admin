"use client";

import { MessageActions, MessageProps } from "@/store/MessageStore";
import { useEffect } from "react";

type SnackBarProps = Pick<MessageProps, "show" | "message" | "delay"> &
  Pick<MessageActions, "close">;

const SnackBar = ({ show, close, message, delay }: SnackBarProps) => {
  useEffect(() => {
    if (!show) return;

    const timer = setTimeout(() => {
      close();
    }, delay);

    return () => {
      clearTimeout(timer); // 컴포넌트 언마운트 시 타이머 정리
    };
  }, [close, delay, show]);

  return (
    <div
      className={`fixed shadow-[8px_8px_8px_rgba(0,0,0,0.4)] bottom-0 left-1/2 z-10 bg-primary rounded text-label3-regular text-white py-[1.5rem] px-[2rem] transition-all ease-linear duration-500 ${show ? "opacity-100 bottom-16" : "opacity-10 translate-y-36"}`}>
      {message}
    </div>
  );
};

export default SnackBar;
