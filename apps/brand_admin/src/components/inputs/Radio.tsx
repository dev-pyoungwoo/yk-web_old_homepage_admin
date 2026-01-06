import { CommonRadioProps } from "./types";
import { useId } from "react";
import * as React from "react";

const Radio = ({
  items,
  onChange,
  ...props
}: Omit<CommonRadioProps, "label">) => {
  const randomId = useId();
  return (
    <div
      className={`h-full rounded flex items-center gap-[2rem] text-label3-regular`}>
      {items?.map((item) => (
        <div key={item.id} className={`flex items-center gap-1`}>
          <input
            id={randomId + item.id}
            type="radio"
            defaultChecked={props.value === item.id}
            {...props}
            onChange={() => onChange?.(item.id)}
          />
          <label
            htmlFor={randomId + item.id}
            className={`cursor-pointer flex items-center gap-[.1rem]`}>
            {item.text}
            {item.icon}
          </label>
        </div>
      ))}
    </div>
  );
};

export default Radio;
