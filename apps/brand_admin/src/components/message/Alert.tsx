import { MessageActions, MessageProps } from "@/store/MessageStore";
import InfoButton from "@/components/buttons/InfoButton";
import { useEffect, useRef } from "react";

type AlertProps = Pick<MessageProps, "show" | "message" | "callback"> &
  Pick<MessageActions, "close">;

const centerCss = `flex justify-center items-center whitespace-pre-line leading-[2.5rem] text-center`;

const Alert = ({ show, close, message, callback }: AlertProps) => {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setTimeout(() => ref.current?.focus(), 500);
  }, [show, message]);

  return (
    <div
      className={`fixed z-50 flex flex-col justify-between gap-[1rem] rounded
      min-w-[50rem]      
      top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] 
      transition-all duration-300 bg-white
      text-label2-regular 
      ${show ? "visible opacity-100" : "opacity-0 invisible"}`}
      style={{ boxShadow: "0 0 10px 5px rgba(0,0,0,0.2)" }}>
      <div className={`h-[6.4rem] flex items-center justify-end pr-[4rem]`}>
        <button className={`w-[2.4rem] h-[2.4rem] text-label4-medium`}>
          X
        </button>
      </div>
      <p className={`h-[8.2rem] ${centerCss}`}>{message}</p>
      <div className={`h-[8.6rem] ${centerCss}`}>
        <InfoButton
          ref={ref}
          title={"닫기"}
          onClick={() => {
            if (callback) callback();
            close();
          }}
        />
      </div>
    </div>
  );
};

export default Alert;
