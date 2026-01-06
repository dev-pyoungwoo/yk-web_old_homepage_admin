import { CommonInputProps } from "@/components/inputs/types";
import { Input as SInput } from "@/components/ui/input";
import React from "react";

const Input = React.memo(({ ...props }: Omit<CommonInputProps, "label">) => {
  return <SInput {...props} />;
});

export default Input;
