import { CommonButtonProps } from "./types";
import Button from "@/components/buttons/Button";

const PrimaryButton = ({
  title,
  onClick,
  disabled,
  className,
  ...props
}: CommonButtonProps) => {
  return (
    <Button
      className={`bg-primary-600 hover:bg-primary-700 active:bg-primary-600 text-white
        active:shadow-[inset_0rem_0rem_1rem_rgba(0,0,0,0.4)] ${className}`}
      title={title}
      handleClick={onClick}
      isDisabled={disabled}
      btnType={props.type}
      {...props}
    />
  );
};

export default PrimaryButton;
