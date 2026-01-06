"use client";

import Input from "./Input";
import LabelFieldBox from "@/components/box/LabelFieldBox";
import { CommonInputProps } from "@/components/inputs/types";

const LabelInput = ({ label, children, ref, ...props }: CommonInputProps) => {
  return (
    <LabelFieldBox {...label}>
      <Input ref={ref} {...props} />
      {children}
    </LabelFieldBox>
  );
};

export default LabelInput;
