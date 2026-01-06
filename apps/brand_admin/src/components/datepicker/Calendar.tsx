"use client";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker, {
  ReactDatePickerCustomHeaderProps,
  registerLocale,
} from "react-datepicker";
import CustomInput from "@/components/datepicker/CustomInput";
import right from "@/../public/icon/chevron-right.svg";
import left from "@/../public/icon/chevron-left.svg";
import { getMonth, getYear } from "date-fns";
import { ko } from "date-fns/locale";
import Button from "@/components/buttons/Button";
import { Portal } from "@radix-ui/react-portal";
import { formatDate } from "@/lib";

registerLocale("ko", ko);

const YEARS = Array.from(
  { length: getYear(new Date()) + 1 - 1900 },
  (_, i) => getYear(new Date()) - i
);
const MONTHS = [
  "1월",
  "2월",
  "3월",
  "4월",
  "5월",
  "6월",
  "7월",
  "8월",
  "9월",
  "10월",
  "11월",
  "12월",
];

/**
 * 캘린더 설정 옵션 :: 변경시 하단에 추가하면 됩니다.
 */
const calendarOptions = {
  locale: "ko",
  showYearDropdown: true,
  showTimeSelect: false,
  scrollableYearDropdown: true,
  yearDropdownItemNumber: 100,
  dateFormat: "yyyy.MM.dd HH:mm",
};

export type CalendarProps = {
  setDate?: Date | undefined;
  isTimePickerEnabled?: boolean;
  name?: string;
  disabled?: boolean;
  onChange?: (date: Date | null) => void;
  isClearable?: boolean;
};

const Calendar = ({
  setDate,
  isTimePickerEnabled = false,
  name,
  disabled = false,
  onChange,
  isClearable,
}: CalendarProps) => {
  const startDate = setDate || undefined;

  const handleTimeChange = (type: "hours" | "minutes", value: number) => {
    if (type === "hours") {
      startDate?.setHours(value);
    } else {
      startDate?.setMinutes(value);
    }
    onChange?.(startDate ? new Date(startDate) : new Date());
  };

  const handleInputChange = (value: string) => {
    const newDate = new Date(value);
    onChange?.(newDate);
  };

  const handleClear = () => {
    onChange?.(null);
  };

  return (
    <div className={`relative`}>
      <DatePicker
        calendarClassName="custom-month-container customHeaderCalendar"
        customInput={
          <CustomInput
            calendarName={name}
            handleChange={handleInputChange}
            onClear={handleClear}
            isTimePickerEnabled={isTimePickerEnabled}
            disabled={disabled}
            isClearable={isClearable ?? true}
          />
        }
        selected={startDate}
        disabled={disabled}
        value={
          startDate ? formatDate(startDate, isTimePickerEnabled) : undefined
        }
        onChange={(date) => date && onChange?.(date)}
        popperContainer={CalendarContainer}
        fixedHeight
        renderCustomHeader={(props) => (
          <div className={`flex flex-col text-label2-regular`}>
            <CustomHeader isTimePickerEnabled {...props} />
            {isTimePickerEnabled && (
              <TimePickerSelect
                hours={startDate?.getHours()}
                minutes={startDate?.getMinutes()}
                handleTimeChange={handleTimeChange}
              />
            )}
          </div>
        )}
        {...calendarOptions}
      />
    </div>
  );
};

interface CustomHeaderProps extends ReactDatePickerCustomHeaderProps {
  isTimePickerEnabled: boolean;
  hours?: number;
  minutes?: number;
  handleTimeChange?: (type: "hours" | "minutes", value: number) => void;
}

/* Calendar - Header 부분 */
const CustomHeader = ({
  date,
  changeYear,
  decreaseMonth,
  increaseMonth,
  prevMonthButtonDisabled,
  nextMonthButtonDisabled,
}: CustomHeaderProps) => {
  return (
    <div className="flex flex-col text-label2-regular">
      <div className="flex justify-between items-center bg-white h-full px-3 pl-6">
        <div>
          <span className="text-black">{MONTHS[getMonth(date)]}</span>
          <select
            value={getYear(date)}
            className="bg-white border-0 focus:border-none custom-scrollbar overflow-y-auto focus:outline-none p-[1rem]"
            onChange={({ target: { value } }) => changeYear(+value)}>
            {YEARS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Button
            btnType={"button"}
            className="!p-0 !inline-block"
            handleClick={decreaseMonth}
            isDisabled={prevMonthButtonDisabled}
            rightIcon={left}
          />
          <Button
            btnType={"button"}
            className="!p-0 !inline-block"
            handleClick={increaseMonth}
            isDisabled={nextMonthButtonDisabled}
            rightIcon={right}
          />
        </div>
      </div>
    </div>
  );
};

const timeOptions = (i: number) => {
  return Array.from({ length: i }).map((_, i) => (
    <option key={i} value={i}>
      {i.toString().padStart(2, "0")}
    </option>
  ));
};

const hourOptions = (() => timeOptions(24))();
const minuteOptions = (() => timeOptions(60))();

const TimePickerSelect = ({
  hours,
  handleTimeChange,
  minutes,
}: Pick<CustomHeaderProps, "hours" | "minutes" | "handleTimeChange">) => {
  return (
    <div className="flex gap-[2rem] justify-center items-center w-full">
      <div className="flex items-center space-x-2">
        <select
          id="hours"
          value={hours}
          onChange={({ target: { value } }) =>
            handleTimeChange?.("hours", parseInt(value, 10))
          }
          className="bg-white border border-gray-300 rounded px-2 py-1">
          {hourOptions}
        </select>
        <label htmlFor="hours"> 시</label>
      </div>
      <div className="flex items-center space-x-2">
        <select
          id="minutes"
          value={minutes}
          onChange={({ target: { value } }) =>
            handleTimeChange?.("minutes", parseInt(value, 10))
          }
          className="bg-white border border-gray-300 rounded px-2 py-1">
          {minuteOptions}
        </select>
        <label htmlFor="minutes"> 분</label>
      </div>
    </div>
  );
};

const CalendarContainer = ({ children }: { children?: React.ReactNode }) => (
  <Portal>
    <div className="w-full">{children}</div>
  </Portal>
);

export default Calendar;
