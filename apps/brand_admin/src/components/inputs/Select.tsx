import { CommonSelectProps, DataType } from "@/components/inputs/types";
import ArrowUpIcon from "@/assets/icon/ArrowUpIcon";
import { ReactNode } from "react";

type SelectProps = Omit<CommonSelectProps, "label"> & {
  textKey?: string;
  children?: ReactNode;
  mode?: "group" | "default";
};
type Style = {
  height?: string;
  padding?: string;
  fontSize?: number;
  minWidth?: number;
};

const SIZE: { xs?: Style; sm?: Style; md?: Style; lg?: Style } = {
  xs: { fontSize: 12, minWidth: 70, height: "3rem", padding: "0 1rem" },
  sm: { height: "4rem", padding: "1.2rem 4.7rem 1.2rem 1.5rem" },
  lg: { height: "", padding: "" },
};

const Select = ({
  items,
  textKey = "text",
  size = "md",
  mode = "default",
  children,
  ...props
}: SelectProps) => {
  const style = SIZE[size] || ({} as Style);
  return (
    <div
      className={`h-full rounded relative flex items-center ${props.className}`}>
      <select
        {...props}
        className={`w-full text-label2-regular bg-white appearance-none rounded cursor-pointer`}
        style={style}>
        {children}
        {items?.map((select) => {
          if ("children" in select && mode === "group") {
            const childrenItems = select as DataType & { children: DataType[] };
            return (
              <optgroup
                key={childrenItems.id}
                label={childrenItems[textKey] as string}>
                {childrenItems.children.map((child) => (
                  <option key={child.id} value={child.id || undefined}>
                    {child[textKey] as string}
                  </option>
                ))}
              </optgroup>
            );
          } else {
            return (
              <option key={select.id} value={select.id ?? undefined}>
                {select[textKey] as string}
              </option>
            );
          }
        })}
      </select>

      <ArrowUpIcon
        className={`absolute w-[1.2rem] right-[1.5rem] text-primary top-0 h-full pointer-events-none`}
      />
    </div>
  );
};

export default Select;
