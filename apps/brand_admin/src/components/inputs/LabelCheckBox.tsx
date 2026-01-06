import LabelFieldBox from "@/components/box/LabelFieldBox";
import { CommonCheckBoxProps } from "@/components/inputs/types";
import CheckBox from "@/components/inputs/CheckBox";

const LabelCheckBox = ({ label, children, ...props }: CommonCheckBoxProps) => {
  return (
    <LabelFieldBox {...label}>
      <CheckBox {...props} />
      {children}
    </LabelFieldBox>
  );
};

export default LabelCheckBox;
