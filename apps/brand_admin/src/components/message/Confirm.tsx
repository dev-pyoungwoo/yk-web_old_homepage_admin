import { MessageActions, MessageProps } from "@/store/MessageStore";
import PrimaryButton from "@/components/buttons/PrimaryButton";
import InfoButton from "@/components/buttons/InfoButton";

type ConfirmProps = Pick<
  MessageProps,
  "show" | "message" | "title" | "callback"
> &
  Pick<MessageActions, "close">;

const centerCss = `flex justify-center items-center whitespace-pre-line leading-[2.5rem] text-center`;

const Confirm = ({
  show,
  close,
  message,
  title = "Confirm",
  callback,
}: ConfirmProps) => {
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
        <button className={`w-[2.4rem] h-[2.4rem] text-label4-medium`}>
          X
        </button>
      </div>
      <p className={`h-[8.2rem] ${centerCss}`}>{message}</p>
      <div className={`h-[8.6rem] gap-[1rem] ${centerCss}`}>
        <InfoButton title={"닫기"} onClick={close} />
        <PrimaryButton
          title={"확인"}
          onClick={() => {
            if (!show) return;
            callback?.();
            close();
          }}
        />
      </div>
    </div>
  );
};

export default Confirm;
