import { CommonButtonProps, variantType } from "./types";
import Button from "@/components/buttons/Button";

const variantCss: Record<variantType, string> = {
  danger:
    "border-danger_dark text-danger_dark active:border-red-700 hover:border-red-700",
  warning:
    "border-danger_dark text-gray-900 active:border-red-700 hover:border-red-700",
  success:
    "border-success text-gray-900 active:border-success-600 hover:border-success-600",
  inProgress:
    "border-primary-400 text-gray-900 active:border-primary-500 hover:border-primary-500",
  default:
    "border-gray-900 text-gray-900 active:border-gray-950 hover:border-gray-950",
  muted:
    "border-gray-500 text-gray-900 active:border-gray-600 hover:border-gray-600",
  primary:
    "border-primary-300 hover:border-primary-600 active:border-primary-600 text-primary-600",
};

const InfoButton = ({
  title,
  onClick,
  disabled,
  className,
  variant = "primary",
  ...props
}: CommonButtonProps) => {
  return (
    <Button
      className={`
        border-[0.1rem] border-solid rounded-[0.5rem] bg-white  
        active:shadow-[inset_0rem_0rem_1rem_rgba(0,0,0,0.4)] ${className} ${variantCss[variant as variantType]}
      `}
      title={title}
      handleClick={onClick}
      isDisabled={disabled}
      btnType={props.type}
      {...props}
    />
  );
};

export default InfoButton;
