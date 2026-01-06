import Image from "next/image";
import "@/styles/common/Button.module.scss";
import { MouseEventHandler, ReactNode, Ref } from "react";

export type PropsCustomButton = {
  title?: string;
  handleClick?: MouseEventHandler<HTMLButtonElement>;
  btnType?: "button" | "submit";
  textStyles?: string;
  leftIcon?: string;
  rightIcon?: string;
  isDisabled?: boolean;
  className?: string;
  children?: ReactNode;
  size?: "sm" | "md" | "lg" | "";
  ref?: Ref<HTMLButtonElement>;
};

const Button: React.FC<PropsCustomButton> = ({
  title,
  handleClick,
  btnType = "button",
  textStyles,
  leftIcon,
  rightIcon,
  isDisabled = false,
  className = "",
  size = "md",
  ref,
  children,
}) => {
  return (
    <button
      ref={ref}
      className={`relative flex items-center gap-[1rem] btn rounded disabled:pointer-events-none common-btn ${size} ${className}`}
      type={btnType}
      disabled={isDisabled}
      onClick={handleClick}>
      {leftIcon && (
        <div>
          <Image
            src={leftIcon}
            alt="icon"
            width={24}
            height={24}
            className="imgContainer max-w-none max-h-none"
          />
        </div>
      )}

      {title && <span className={`flex-1 ${textStyles}`}>{title}</span>}

      {rightIcon && (
        <div>
          <Image
            src={rightIcon}
            alt="icon"
            width={24}
            height={24}
            className="imgContainer max-w-none max-h-none"
          />
        </div>
      )}
      {children}
    </button>
  );
};

export default Button;
