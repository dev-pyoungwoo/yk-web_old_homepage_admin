"use client";

import React, { useCallback, useRef, useState } from "react";
import TextGroup from "@/components/box/TextGroup";
import SaveContainerBox from "@/components/box/SaveContainerBox";
import PrimaryButton from "@/components/buttons/NormalButton";
import LabelField from "@/components/box/LabelFieldBox";
import RangeDatePicker from "@/components/datepicker/RangeDatePicker";
import { DataType, Radio, Select } from "@/components/inputs";
import { CheckData, StatusKey, StatusTypes } from "@/constants/enums";
import {
  defaultResultPopup,
  PopupInsert,
  PopupSelectOrderNumber,
  PopupUpdate,
  ResponsePopup,
} from "@/app/api/service/popupApi";
import CheckBox from "@/components/inputs/CheckBox";
import { useMessageStore } from "@/store/MessageStore";
import useForm from "@/hooks/useForm";
import ImageUploaderBox from "@/components/box/ImageUploaderBox";
import { Input } from "@/components/ui/input";
import { validatePopupData } from "@/app/popup/utils/validation";
import { StaticImageData } from "next/image";
import { useFileChangeHandler } from "@/app/popup/utils/handler";

// 1. 상태 radio Button Options
const checkData = CheckData;

const PopupDetail = ({
  data: initData = defaultResultPopup,
  centerOptions: centerOptions,
}: {
  data?: ResponsePopup;
  centerOptions: DataType[];
}) => {
  const {
    values: searchCode,
    handleChange,
    handlePropValueChange,
  } = useForm<ResponsePopup>((initData || defaultResultPopup) as ResponsePopup);

  const actions = useMessageStore((state) => state.actions);
  const [startAt, setStartAt] = useState<Date>(new Date(searchCode.startAt)); // 노출 기간 (시작일)
  const [endAt, setEndAt] = useState<Date>(new Date(searchCode?.endAt)); // 노출 기간 (종료일)
  const [currentState, setCurrentState] = useState<string>(
    initData?.status ?? Object.keys(StatusTypes)[1]
  ); // 상태 DEFAULT : 미노출
  const [isOrderNumberEnabled, setIsOrderNumberEnabled] =
    useState<boolean>(true); // 순서 변경 활성화 유무
  const [imageSrc, setImageSrc] = useState<string | StaticImageData>( // 이미지
    searchCode?.thumbnail?.[0]?.path
      ? process.env.NEXT_PUBLIC_IMG_BASE_URL + `${searchCode.thumbnail[0].path}`
      : ""
  );

  const orderCheckBoxRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // validation
  const validation = () => {
    // date 타입 변환
    if (searchCode.startAt) {
      handlePropValueChange("startAt", searchCode.startAt);
    }
    if (searchCode.endAt) {
      handlePropValueChange("endAt", searchCode.endAt);
    }
    const errorMessage = validatePopupData(searchCode);
    return errorMessage || true;
  };

  // 첫번째로 노출하기 CheckBox Event
  const setOrderToFirstAndDisable = (
    e: React.MouseEvent<HTMLInputElement, MouseEvent>
  ) => {
    const isChecked = e.currentTarget.checked;
    handlePropValueChange("orderNumber", isChecked ? 1 : "");

    if (isChecked === isOrderNumberEnabled) {
      setIsOrderNumberEnabled(!isOrderNumberEnabled);
    }
  };

  // 순서 확인 API 요청
  const checkOrderNumber = async () => {
    if (searchCode?.orderNumber) {
      if (searchCode.orderNumber === initData.orderNumber) return false;

      const orderNumber = Number(searchCode?.orderNumber);
      const centerType = searchCode?.centerSeq || 52;

      const res = await PopupSelectOrderNumber(orderNumber, centerType);

      const message = !res.data
        ? `입력 가능한 순서입니다.
          해당 순서로 설정하시겠습니까?`
        : `‘${orderNumber}’은(는) 다른 팝업이 등록되어 있습니다. 
          기존 등록되어있던 팝업보다 
          먼저 노출되도록 설정하시겠습니까?`;

      actions.confirm(message, () =>
        setIsOrderNumberEnabled(!isOrderNumberEnabled)
      );
    } else {
      actions.alert("순서를 입력해 주세요");
    }
  };

  // 순서 초기화
  const resetOrderNumber = () => {
    handlePropValueChange("orderNumber", "");
    if (!isOrderNumberEnabled) setIsOrderNumberEnabled(!isOrderNumberEnabled);
  };

  // 센터 변경 시 순서 초기화
  const centerChangeHandler = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const updateData = e.target.value;
    handlePropValueChange("centerSeq", updateData);
    resetOrderNumber();
    if (orderCheckBoxRef.current) orderCheckBoxRef.current.checked = false;
  };

  // 노출 여부 Radio Button Handler
  const statusChangeHandler = (id: string | number | null) => {
    if (id === null) return false;
    if (id) {
      setCurrentState(id as string);
      handlePropValueChange("status", id as StatusKey);
    }
  };

  // 저장 Handler
  const handleSave = useCallback(
    async (data: ResponsePopup) => {
      if (initData.id === undefined || initData.id === null) {
        await PopupInsert(data);
      } else {
        await PopupUpdate(data, initData.id as number);
      }
    },
    [initData]
  );

  // 이미지 Handler
  const handleFileChange = useFileChangeHandler(
    handlePropValueChange,
    setImageSrc,
    "file",
    "thumbnail"
  );

  // 날짜 Handler
  const handleDateChange = useCallback(
    (key: string, setFn: (value: Date) => void) => {
      return (value: Date) => {
        setFn(value);
        handlePropValueChange(key as keyof ResponsePopup, value);
      };
    },
    [handlePropValueChange]
  );

  return (
    <SaveContainerBox
      initialValues={initData || {}}
      state={searchCode}
      redirectUrl={"/popup"}
      title={"팝업 등록/수정"}
      validation={validation}
      onSave={handleSave}>
      <h1 className="text-body4-regular mb-[2rem]">
        * 팝업 등록 시 안내 문구 노출 예정
      </h1>
      <TextGroup>
        <LabelField title={"노출 여부"} required={true}>
          <Radio
            items={checkData}
            name={"status"}
            value={currentState}
            onChange={statusChangeHandler}
            icon={undefined}
          />
        </LabelField>
        <LabelField title={"센터 선택"} required={true}>
          <Select
            items={centerOptions}
            defaultValue={searchCode?.center?.id}
            name={"centerType"}
            className={`w-[50vh]`}
            disabled={!!searchCode.id}
            onChange={centerChangeHandler}
          />
        </LabelField>
        <LabelField
          title={"순서"}
          contentsClassName={`flex gap-[1rem] items-center max-w-[50vh]`}>
          <Input
            type={`number`}
            min="1"
            name={"orderNumber"}
            value={searchCode?.orderNumber || ""}
            disabled={!isOrderNumberEnabled}
            onChange={handleChange}
          />
          <PrimaryButton
            title={`순서 확인`}
            onClick={checkOrderNumber}
            disabled={!isOrderNumberEnabled}
          />
          <CheckBox
            items={[{ id: "label", text: "첫번째 노출" }]}
            onClick={setOrderToFirstAndDisable}
            ref={orderCheckBoxRef}
          />
        </LabelField>
        <LabelField title={"제목"} required={true}>
          <Input
            name={"title"}
            defaultValue={searchCode?.title}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField
          title={`노출 기간`}
          contentsClassName={`flex gap-[1rem] items-center`}>
          <RangeDatePicker
            isTimePickerEnabled={true}
            isFixedForOneWeek={true}
            startAt={startAt}
            endAt={endAt}
            setStartAt={handleDateChange("startAt", setStartAt)}
            setEndAt={handleDateChange("endAt", setEndAt)}
          />
        </LabelField>
        <LabelField title={"링크"}>
          <Input
            name={"urlLink"}
            defaultValue={searchCode?.urlLink}
            onChange={handleChange}
          />
        </LabelField>
        <LabelField
          title={"이미지 등록"}
          contentsClassName={`flex gap-[1rem] items-center`}
          isError={false}>
          <ImageUploaderBox
            imageSrc={imageSrc as string} // 이미지 소스 상태 전달
            fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>} // ref 전달
            onImageChange={handleFileChange}
          />
        </LabelField>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default PopupDetail;
