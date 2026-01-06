"use client";
import LabelFieldBox from "@/components/box/LabelFieldBox";
import Radio from "./Radio";
import { CommonRadioProps } from "./types";

const LabelRadio = ({
  label,
  children,
  items,
  onChange,
  icon,
  ...props
}: CommonRadioProps) => {
  return (
    <LabelFieldBox {...label}>
      <Radio items={items} onChange={onChange} icon={icon} {...props} />
      {children}
    </LabelFieldBox>
  );
};

export default LabelRadio;
