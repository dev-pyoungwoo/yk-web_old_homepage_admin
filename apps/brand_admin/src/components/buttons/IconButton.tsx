import Button from "@/components/buttons/Button";
import { MouseEventHandler } from "react";

type IconButtonProps = {
  icon: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  className?: string;
  disabled?: boolean;
};

const IconButton = ({
  icon,
  onClick,
  className,
  ...props
}: IconButtonProps) => {
  return (
    <Button
      leftIcon={icon}
      handleClick={onClick}
      className={`
        border-[1px] border-solid border-gray-300 size-[48px] justify-center max-w-none max-h-none
        hover:border-primary-600 active:shadow-[inset_0rem_0rem_1rem_rgba(0,0,0,0.4)] active:border-primary-300
        ${className}
      `}
      isDisabled={props.disabled}
      {...props}
    />
  );
};

export default IconButton;
