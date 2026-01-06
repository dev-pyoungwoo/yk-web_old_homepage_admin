import LabelFieldBox from "@/components/box/LabelFieldBox";
import { CommonSelectProps } from "./types";
import Select from "./Select";

const LabelSelect = ({
  label,
  children,
  items,
  ...props
}: CommonSelectProps) => {
  return (
    <LabelFieldBox {...label}>
      <Select items={items} {...props} />
      {children}
    </LabelFieldBox>
  );
};

export default LabelSelect;
