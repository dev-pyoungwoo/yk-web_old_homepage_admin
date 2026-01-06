/* Label 컴포넌트의 Props */
import { ComponentProps } from "react";
import { CheckBoxDataType } from "@/components/inputs/types";

export interface SearchLabelProps extends ComponentProps<"label"> {
  title: string;
  required?: boolean;
  width?: string;
  contentsClassName?: string;
}

export interface CommonSearchLabelComponentProps {
  label: SearchLabelProps;
}

/* Label Select 의 Props */
export interface CommonSearchCheckBoxProps
  extends Omit<ComponentProps<"input">, "onChange">,
    CommonSearchLabelComponentProps {
  items: CheckBoxDataType[];
  onChange?: (id: number, index: number, checked: boolean) => void;
}
