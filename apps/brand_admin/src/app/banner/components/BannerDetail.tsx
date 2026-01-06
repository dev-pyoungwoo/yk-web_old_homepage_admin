"use client";

import SaveContainerBox from "@/components/box/SaveContainerBox";
import React, { useCallback, useRef, useState } from "react";
import { DataType, Radio } from "@/components/inputs";
import { CheckData, StatusKey, StatusTypes } from "@/constants/enums";
import LabelField from "@/components/box/LabelFieldBox";
import { TextGroup } from "@/components/box";
import { Input } from "@/components/ui/input";
import PrimaryButton from "@/components/buttons/NormalButton";
import CheckBox from "../../../components/inputs/CheckBox";
import RangeDatePicker from "@/components/datepicker/RangeDatePicker";
import {
  BannerInsert,
  BannerSelectOrderNumber,
  BannerUpdate,
  defaultResultBanner,
  ResultBanner,
} from "@/app/api/service/bannerApi";
import useForm from "@/hooks/useForm";
import { StaticImageData } from "next/image";
import Select from "@/components/inputs/Select";
import ImageUploaderBox from "@/components/box/ImageUploaderBox";
import { useFileChangeHandler } from "@/app/popup/utils/handler";
import { validationBanner } from "@/app/banner/utils/validation";
import { useMessageStore } from "@/store/MessageStore";

/* 배너 타입 */
const bannerType: DataType[] = [
  { id: "FOOTER_STRIP", text: "하단 띠 배너" },
  { id: "BOARD", text: "게시판 배너" },
];

// 1. 상태 radio Button Options
const checkData = CheckData;

const BannerDetail = ({
  data: initData = defaultResultBanner,
  centerOptions: centerOptions,
}: {
  data?: ResultBanner;
  centerOptions: DataType[];
}) => {
  const {
    values: searchCode,
    handleChange,
    handlePropValueChange,
  } = useForm<ResultBanner>((initData || defaultResultBanner) as ResultBanner);
  const actions = useMessageStore((state) => state.actions);
  const [startAt, setStartAt] = useState<Date>(new Date(searchCode.startAt)); // 노출 기간 (시작일)
  const [endAt, setEndAt] = useState<Date>(new Date(searchCode?.endAt)); // 노출 기간 (종료일)
  const [currentState, setCurrentState] = useState<string>(
    initData?.status ?? Object.keys(StatusTypes)[1]
  ); // 상태 DEFAULT : 미노출
  const [currentBannerType, setCurrentBannerType] = useState<string>(
    initData?.bannerType ?? (bannerType[0].id as string)
  );
  const [isOrderNumberEnabled, setIsOrderNumberEnabled] =
    useState<boolean>(true); // 순서 변경 활성화 유무
  const [pcImg, setPcImg] = useState<string | StaticImageData>( // PC 이미지
    searchCode?.thumbnail?.[0]?.path
      ? process.env.NEXT_PUBLIC_IMG_BASE_URL +
          `${searchCode.thumbnail?.[0]?.path}`
      : ""
  );
  const [moImg, setMoImg] = useState<string | StaticImageData>( // MOBILE 이미지
    searchCode?.thumbnailMobile?.[0]?.path
      ? process.env.NEXT_PUBLIC_IMG_BASE_URL +
          `${searchCode.thumbnailMobile?.[0]?.path}`
      : ""
  );

  const orderCheckBoxRef = useRef<HTMLInputElement>(null);
  const pcFileInputRef = useRef<HTMLInputElement>(null);
  const moFileInputRef = useRef<HTMLInputElement>(null);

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

  // 순서 확인 API
  const checkOrderNumber = async () => {
    if (searchCode?.orderNumber) {
      if (searchCode.orderNumber === initData.orderNumber) return false;

      const orderNumber = Number(searchCode?.orderNumber);
      const centerType = searchCode?.centerSeq || 0;

      const res = await BannerSelectOrderNumber(orderNumber, centerType);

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

  // 센터 변경 시 순서 초기화
  const centerChangeHandler = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const updateData = e.target.value;
    handlePropValueChange("centerSeq", updateData);
    resetOrderNumber();
    if (orderCheckBoxRef.current) orderCheckBoxRef.current.checked = false;
  };

  // 순서 초기화
  const resetOrderNumber = () => {
    handlePropValueChange("orderNumber", "");
    if (!isOrderNumberEnabled) setIsOrderNumberEnabled(!isOrderNumberEnabled);
  };

  // 노출 여부 Radio Button Handler
  const statusChangeHandler = (id: string | number | null) => {
    if (id === null) return false;
    if (id) {
      setCurrentState(id as string);
      handlePropValueChange("status", id as StatusKey);
    }
  };

  // 배너 타입 변경
  const bannerTypeChangeHandler = (id: string | number | null) => {
    if (id === null) return false;
    if (id) {
      setCurrentBannerType(id as string);
      handlePropValueChange("bannerType", id as string);
    }
  };

  // 날짜 Handler
  const handleDateChange = useCallback(
    (key: string, setFn: (value: Date) => void) => {
      return (value: Date) => {
        setFn(value);
        handlePropValueChange(key as keyof ResultBanner, value);
      };
    },
    [handlePropValueChange]
  );

  // PC 이미지 Handler
  const handlePcFileChange = useFileChangeHandler(
    handlePropValueChange,
    setPcImg,
    "pcImg",
    "thumbnail"
  );

  // Mobile 이미지 Handler
  const handleMoFileChange = useFileChangeHandler(
    handlePropValueChange,
    setMoImg,
    "moImg",
    "thumbnailMobile"
  );

  // validation
  const validation = () => {
    // date 타입 변환
    if (searchCode.startAt) {
      handlePropValueChange("startAt", searchCode.startAt);
    }
    if (searchCode.endAt) {
      handlePropValueChange("endAt", searchCode.endAt);
    }
    const errorMessage = validationBanner(searchCode);
    return errorMessage || true;
  };

  // 저장 Handler
  const handleSave = useCallback(
    async (data: ResultBanner) => {
      if (initData.id === undefined || initData.id === null) {
        await BannerInsert(data);
      } else {
        await BannerUpdate(data, initData.id as number);
      }
    },
    [initData]
  );

  return (
    <SaveContainerBox
      initialValues={initData || {}}
      state={searchCode}
      title="배너 등록/수정"
      redirectUrl={"./"}
      validation={validation}
      onSave={handleSave}>
      <h1 className="text-body4-regular mb-[2rem]">
        * 배너 등록 시 안내 문구 노출 예정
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
        <LabelField title={"배너 타입"} required={true}>
          <Radio
            items={bannerType}
            name={"bannerType"}
            value={currentBannerType}
            onChange={bannerTypeChangeHandler}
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
          title={"PC 이미지 등록"}
          contentsClassName={`flex gap-[1rem] items-center`}
          isError={false}>
          <ImageUploaderBox
            imageSrc={pcImg as string} // 이미지 소스 상태 전달
            fileInputRef={pcFileInputRef as React.RefObject<HTMLInputElement>} // ref 전달
            onImageChange={handlePcFileChange}
            width={800}
            height={50}
          />
        </LabelField>
        <LabelField
          title={"Mobile 이미지 등록"}
          contentsClassName={`flex gap-[1rem] items-center`}
          isError={false}>
          <ImageUploaderBox
            imageSrc={moImg as string} // 이미지 소스 상태 전달
            fileInputRef={moFileInputRef as React.RefObject<HTMLInputElement>} // ref 전달
            onImageChange={handleMoFileChange}
            width={400}
            height={75}
          />
        </LabelField>
      </TextGroup>
    </SaveContainerBox>
  );
};

export default BannerDetail;
