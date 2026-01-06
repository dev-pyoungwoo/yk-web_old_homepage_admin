import { useState, ChangeEvent, Dispatch, SetStateAction } from "react";

type UseFormReturn<T> = {
  values: T;
  handleChange: (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => void;
  handlePropValueChange: (key: keyof T, value: T[keyof T]) => void;
  reset: () => void;
  setValues: Dispatch<SetStateAction<T>>;
};

const convertValue = (value: string | undefined, orgValue: unknown) => {
  const numberValue = Number(value);

  if (typeof orgValue === "number") return numberValue;
  else if (value?.toLowerCase() === "true") return true;
  else if (value?.toLowerCase() === "false") return false;
  else return value;
};

// Form 관리를 위한 Custom Hook
const useForm = <T>(initialValues: T): UseFormReturn<T> => {
  const [values, setValues] = useState<T>(() => initialValues);

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    if (
      event.target instanceof HTMLInputElement &&
      event.target.type === "checkbox"
    ) {
      const { name, value, checked } = event.target;
      const typeChangeValue = convertValue(
        value,
        initialValues[name as keyof T]
      );
      setValues((prevValues) => {
        // 체크박스가 배열로 관리될 경우 처리
        let value = prevValues[name as keyof T] as unknown | unknown[];

        // 여러건
        if (Array.isArray(value)) {
          value = checked
            ? [...value, typeChangeValue]
            : value.filter((item) => item !== typeChangeValue);
        }
        // 단건
        else {
          value = checked ? typeChangeValue : undefined;
        }

        return { ...prevValues, [name]: value };
      });
    } else {
      const { name, value } = event.target;

      // 일반 input/select 처리
      setValues((prevValues) => ({
        ...prevValues,
        [name]:
          event.target instanceof HTMLSelectElement
            ? value
            : convertValue(value, initialValues[name as keyof T]),
      }));
    }
  };

  const handlePropValueChange = (key: keyof T, value: T[keyof T]) => {
    setValues((prevValues) => {
      // 이전 값과 동일하면 업데이트하지 않음
      if (prevValues[key] === value) {
        return prevValues;
      }
      return {
        ...prevValues,
        [key]: value,
      };
    });
  };

  const reset = () => {
    setValues(initialValues);
  };

  return {
    values,
    handleChange,
    reset,
    setValues,
    handlePropValueChange,
  };
};

export default useForm;
