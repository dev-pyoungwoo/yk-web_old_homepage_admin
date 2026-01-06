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
      className={`bg-gray-600 hover:bg-gray-700 active:bg-gray-600 h-[5.1rem] text-white common-btn ${className}`}
      title={title}
      handleClick={onClick}
      isDisabled={disabled}
      {...props}
    />
  );
};

export default PrimaryButton;
