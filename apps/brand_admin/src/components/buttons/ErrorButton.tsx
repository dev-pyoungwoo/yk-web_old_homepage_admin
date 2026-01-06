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
      className={`bg-error hover:bg-error-600 active:bg-error-700 text-white common-btn ${className}`}
      title={title}
      handleClick={onClick}
      isDisabled={disabled}
      {...props}
    />
  );
};

export default PrimaryButton;
