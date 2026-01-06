import { UseStatus } from "@/app/api/types";

type ToggleSwitchProps<T, F> = {
  disabled: boolean;
  isSelected: boolean | UseStatus | T | F;
  trueValue?: boolean | "ENABLED" | T;
  falseValue?: boolean | "DISABLED" | F;
  onToggle: (isSelected: boolean | string) => void;
};

const typeCheckValues: UseStatus[] = ["ENABLED", "DISABLED"];

export default function ToggleSwitch<T, F>({
  disabled = false,
  isSelected = false,
  trueValue,
  falseValue,
  onToggle,
}: ToggleSwitchProps<T, F>) {
  const resolvedTrueValue =
    trueValue ??
    (typeCheckValues.includes(isSelected as UseStatus)
      ? ("ENABLED" as T)
      : isSelected === true || isSelected === undefined
        ? (true as T)
        : true);

  const resolvedFalseValue =
    falseValue ??
    (typeCheckValues.includes(isSelected as UseStatus)
      ? ("DISABLED" as F)
      : isSelected === false
        ? (false as F)
        : false);

  const toggleSwitch = () => {
    if (!disabled) {
      const prevOnValue =
        isSelected === resolvedTrueValue
          ? resolvedFalseValue
          : resolvedTrueValue;
      onToggle(prevOnValue as boolean | string);
    }
  };

  return (
    <div
      className={`relative flex items-center w-[5.3rem] h-[2.4rem] px-[0.3rem] py-[0.2rem] rounded-[3.3rem] cursor-pointer transition-all  gap-[1rem]
        ${isSelected === resolvedTrueValue ? "bg-primary-600 text-white" : "bg-primary-300 text-white"} ${disabled ? "opacity-50 pointer-events-none bg-gray-200 text-primary-300" : ""}`}
      data-toggle={isSelected === resolvedTrueValue}
      onClick={toggleSwitch}>
      <div
        className={`w-[1.6rem] h-[1.6rem] rounded-full shadow-md transition-transform 
          ${isSelected === resolvedTrueValue ? "translate-x-12" : "translate-x-0"} ${disabled ? "bg-gray-50" : "bg-white"}`}></div>

      <div
        className={`flex justify-between w-full absolute left-0 right-0 px-3 text-btntextS`}>
        <div
          className={`flex items-center gap-1 ${isSelected !== resolvedTrueValue ? "opacity-100" : ""}`}>
          <span
            className={`${isSelected !== resolvedTrueValue ? "hidden" : "block"}`}>
            ON
          </span>
        </div>
        <div
          className={`flex items-center gap-1 ${isSelected === resolvedTrueValue ? "opacity-100" : ""}`}>
          <span
            className={`${isSelected === resolvedTrueValue ? "hidden" : "block"}`}>
            OFF
          </span>
        </div>
      </div>
    </div>
  );
}
