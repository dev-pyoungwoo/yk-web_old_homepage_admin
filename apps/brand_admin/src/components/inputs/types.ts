import { ComponentProps, ReactNode } from "react";

/* Select Box Data Type */
export type DataType = {
  id: number | string | null;
  text?: string;
  icon?: ReactNode;
  children?: DataType[];
  [key: string]: unknown;
};

/* Label 컴포넌트의 Props */
export interface LabelProps extends ComponentProps<"label"> {
  title: string;
  message?: string;
  isError?: boolean;
  required?: boolean;
  width?: string;
  isBottomBorder?: boolean;
  contentsClassName?: string;
}

/* Label 확장하는 컴포넌트들의 Props 통일화 */
export interface CommonLabelComponentProps {
  label: LabelProps;
}

/* Label Input 의 Props */
export interface CommonInputProps
  extends ComponentProps<"input">,
    CommonLabelComponentProps {}

/* Label Select 의 Props */
export interface CommonSelectProps
  extends Omit<ComponentProps<"select">, "size">,
    CommonLabelComponentProps {
  items: DataType[];
  size?: "xs" | "sm" | "md" | "lg";
}

/* Label Calendar 의 Props */
export interface CommonCalendarProps
  extends Omit<ComponentProps<"input">, "onChange">,
    CommonLabelComponentProps {
  onChange?: (date: string) => void;
  isTimePickerEnabled?: boolean; // timepicker 사용여부
  selectedPeriod?: boolean; // 버튼 활성화 (기간 자동입력)
}

export type CheckBoxDataType = DataType & {
  checked?: boolean;
};

/* Label Select 의 Props */
export interface CommonCheckBoxProps
  extends Omit<ComponentProps<"input">, "onChange">,
    CommonLabelComponentProps {
  type?: "state" | "default";
  items: CheckBoxDataType[];
  onChange?: ({ id, text, checked }: CheckBoxDataType, index: number) => void;
}

/* Label Select 의 Props */
export interface CommonRadioProps
  extends Omit<ComponentProps<"input">, "onChange">,
    CommonLabelComponentProps {
  items: DataType[];
  onChange?: (id: DataType["id"]) => void;
  icon?: ReactNode;
}
