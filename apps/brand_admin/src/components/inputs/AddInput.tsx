"use client";
import { InfoButton } from "@/components/buttons";
import Input from "@/components/inputs/Input";
import { useMessageStore } from "@/store/MessageStore";
import { useEffect, useRef, useState } from "react";
import {
  ArrayPath,
  FieldErrors,
  FieldValues,
  Path,
  useFieldArray,
  UseFormReturn,
} from "react-hook-form";

// AddInputs 컴포넌트 Props 타입
type AddInputsProps<T extends FieldValues> = {
  form: UseFormReturn<T>;
  name: ArrayPath<T>;
  valueKey?: string;
  maxItems?: number;
  className?: string;
};

// InputItem 컴포넌트 Props 타입
type InputItemProps<T extends FieldValues> = {
  form: UseFormReturn<T>;
  name: ArrayPath<T>;
  index: number;
  valueKey?: string;
  isNew?: boolean;
  onRemove: () => void;
};

const Container = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={`w-full bg-white rounded-lg shadow-[0_0_10px_rgba(0,0,0,0.1)] border border-gray-200 ${className}`}>
      {children}
    </div>
  );
};

const InputItem = <T extends FieldValues>({
  form,
  name,
  index,
  valueKey,
  isNew,
  onRemove,
}: InputItemProps<T>) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const {
    register,
    formState: { errors },
  } = form;
  const fieldName =
    `${name}.${index}${valueKey ? `.${valueKey}` : ""}` as Path<T>;

  // 에러 메시지 추출
  const getErrorMessage = (
    errors: FieldErrors<T>,
    name: ArrayPath<T>,
    index: number,
    valueKey?: string
  ) => {
    const fieldErrors = errors[name] as unknown;
    if (!fieldErrors || !Array.isArray(fieldErrors)) return undefined;
    const itemErrors = fieldErrors[index];
    if (!itemErrors) return undefined;
    return valueKey ? itemErrors[valueKey]?.message : itemErrors.message;
  };

  const error = getErrorMessage(errors, name, index, valueKey);

  useEffect(() => {
    if (isNew && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isNew]);

  return (
    <div className="w-full p-4 flex items-center gap-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors group">
      <div className="flex-1">
        <Input
          {...register(fieldName)}
          className={`w-full shadow-[0_0_5px_rgba(0,0,0,0.1)] focus:shadow-[0_0_8px_rgba(0,0,0,0.15)] transition-shadow ${error ? "border-red-500" : ""}`}
          placeholder="입력해주세요"
        />
        {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
      </div>
      <InfoButton title="삭제" size="md" onClick={onRemove} variant="danger" />
    </div>
  );
};

const AddInput = <T extends FieldValues>({
  form,
  name,
  valueKey,
  maxItems = 5,
  className,
}: AddInputsProps<T>) => {
  const messageActions = useMessageStore((state) => state.actions);
  const [newItemIndex, setNewItemIndex] = useState<number | null>(null);
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name,
  });

  const handleAdd = () => {
    if (fields.length >= maxItems) {
      messageActions.alert(`최대 ${maxItems}개까지만 추가할 수 있습니다.`);
      return;
    }

    const newValue = valueKey ? { [valueKey]: "" } : "";
    append(newValue as never);
    setNewItemIndex(fields.length);
  };

  return (
    <div className="space-y-4">
      <Container className={className}>
        <div className="divide-y divide-gray-100">
          {fields.map((field, index) => (
            <InputItem
              key={field.id}
              form={form}
              name={name}
              index={index}
              valueKey={valueKey}
              isNew={index === newItemIndex}
              onRemove={() => remove(index)}
            />
          ))}
        </div>
      </Container>
      <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
        <div className="text-2xl text-gray-600 font-medium">
          {fields.length} / {maxItems}
        </div>
        <InfoButton
          title="추가"
          onClick={handleAdd}
          disabled={fields.length >= maxItems}
          variant="primary"
          className="shadow-[0_0_5px_rgba(0,0,0,0.1)] hover:shadow-[0_0_8px_rgba(0,0,0,0.15)] transition-shadow"
        />
      </div>
    </div>
  );
};

export default AddInput;
