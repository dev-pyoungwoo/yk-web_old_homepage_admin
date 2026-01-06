import LabelField from "@/components/box/LabelFieldBox";
import { CommonCalendarProps } from "@/components/inputs/types";
import RangeDatePicker from "@/components/datepicker/RangeDatePicker";

const LabelCalendar = ({
  label,
  children,
  ...dateProps
}: CommonCalendarProps) => {
  return (
    <LabelField {...label}>
      <RangeDatePicker {...dateProps} />
      {children}
    </LabelField>
  );
};

export default LabelCalendar;
