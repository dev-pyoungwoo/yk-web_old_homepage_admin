import { ComponentProps, Ref } from "react";

export interface CommonButtonProps extends ComponentProps<"button"> {
  title: string;
  type?: "button" | "submit";
  variant?: variantType;
  leftIcon?: string;
  rightIcon?: string;
  size?: "sm" | "md" | "lg";
  ref?: Ref<HTMLButtonElement>;
}

export type variantType =
  | "danger"
  | "warning"
  | "success"
  | "inProgress"
  | "default"
  | "muted"
  | "primary";
