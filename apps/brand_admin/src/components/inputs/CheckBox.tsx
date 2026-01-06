import { CommonCheckBoxProps } from "@/components/inputs/types";
import { useId } from "react";

const CheckBox = ({
  type = "default",
  items,
  onChange,
  ...props
}: Omit<CommonCheckBoxProps, "label">) => {
  const randomId = useId();
  return (
    <div
      className={`h-full rounded flex flex-wrap items-center gap-[2rem] text-label3-regular`}>
      {items?.map((item, index) => (
        <div key={item.id} className={`flex items-center gap-[.8rem]`}>
          <input
            id={randomId + item.id}
            type="checkbox"
            {...(type === "state"
              ? { checked: !!item.checked }
              : { defaultChecked: item.checked })}
            {...props}
            onChange={(event) =>
              onChange?.(
                {
                  id: item.id,
                  text: item.text,
                  checked: !!event?.target.checked,
                },
                index
              )
            }
          />
          <label
            htmlFor={randomId + item.id}
            className={`cursor-pointer ${props.disabled ? "text-gray-400 cursor-not-allowed" : ""}`}>
            {item.text}
          </label>
        </div>
      ))}
    </div>
  );
};

export default CheckBox;
