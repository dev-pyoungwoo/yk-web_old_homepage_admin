import { Input } from "@/components/ui/input";
import LabelFieldBox from "@/components/box/LabelFieldBox";
import { CommonInputProps } from "@/components/inputs/types";

const TextField = ({ label, children, ref, ...props }: CommonInputProps) => {
  return (
    <LabelFieldBox {...label}>
      <Input type={"password"} ref={ref} {...props} />
      {children}
    </LabelFieldBox>
  );
};

export default TextField;
