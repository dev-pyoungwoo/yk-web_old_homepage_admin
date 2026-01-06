import SearchFieldBox from "@/components/box/SearchFieldBox";
import { CommonCalendarProps } from "@/components/inputs/types";
import RangeDatePicker, {
  RangeDatePickerProps,
} from "@/components/datepicker/RangeDatePicker";

const SearchCalendarBox = ({
  label,
  children,
  ...dateProps
}: CommonCalendarProps & RangeDatePickerProps) => {
  return (
    <SearchFieldBox {...label}>
      <RangeDatePicker {...dateProps} />
      {children}
    </SearchFieldBox>
  );
};

export default SearchCalendarBox;
