"use client";
import * as React from "react";
import { useEffect, useState } from "react";
import { PrimaryButton, ToggleSwitch } from "@/components/buttons";
import Calendar from "@/components/datepicker/Calendar";
import uploadImg from "../../../../../public/img/upload.png";
import Image, { StaticImageData } from "next/image";
import { LabelFieldBox, SaveContainerBox, TextGroup } from "@/components/box";
import { DataType, Input, Radio, Select } from "@/components/inputs";

import {
  BackgroundDTO,
  LawyerSelect,
  MultiPartLawyerUpdate,
  ResultLawyer,
  UpdateLawyer,
} from "@/app/api/service/lawyerApi";
import useForm from "@/hooks/useForm";
import MultiSelectV2 from "@/components/inputs/MultiSelectV2";
// import CustomMessage from "@/components/message/CustomMessage";
import {
  CommonCodeFindByGroupCode,
  CommonCodeResultProps,
  CommonCodeSelect,
} from "@/app/api/service/commonCodeApi";
import { CustomDataType2, MultiSelectItem } from "@/app/lawyer/types";
import { useParams } from "next/navigation";
import { CenterInformationSelect } from "@/app/api/service/centerInformationApi";
import RadioState from "@/components/inputs/RadioState";
import { ResponseBranch, selectALLBranches } from "@/app/api/service/branchApi";
import TextAreaAutoReSize from "@/components/inputs/TextAreaAutoReSize";
import { ArrayUtils } from "@/lib";
import { ApiConvertUtil } from "@/app/api/apiConvertUtil";
import BusinessCategoryMultiSelectV2Widget, {
  useBusinessCategoryMultiSelectV2WidgetHook,
} from "@/widget/business-category-widget/BusinessCategoryMultiSelectV2Widget";

const LawyerForm = () => {
  const { id } = useParams<{ id: string }>(); //파라미터로 넘어오 값
  const [, setLawyerList] = useState<ResultLawyer[]>([]); //구성원 데이터 불러오기

  const [branchList, setBranchList] = useState<ResponseBranch[]>([]); //소속 지사 가져오기
  const [centerList, setCenterList] = useState<MultiSelectItem[]>([]); //센터 정보 가져오기

  // const [showMessage, setShowMessage] = useState(false); //벨리데이션 메시지창을 뛰우기 위한 boolean 상태
  const [
    membershipClassificationOneDepthsItems,
    setMembershipClassificationOneDepthsItems,
  ] = useState<CustomDataType2[]>([]); // 구성원 구분 1뎁스

  const [
    membershipClassificationTwoDepthsItems,
    setMembershipClassificationTwoDepthsItems,
  ] = useState<DataType[]>([]); // 구성원 구분 2뎁스

  const [checkData, setCheckData] = useState<DataType[]>([]); // 소속 지사 직무(해당없은, 지사장, 부지사장)
  const [selectedData, setSelectedData] = useState<MultiSelectItem[]>([]); //경력 구분
  const [selectedData2, setSelectedData2] = useState<MultiSelectItem[]>([]); //협회등록 전문 분야

  const businessCategoryWidget = useBusinessCategoryMultiSelectV2WidgetHook([]);

  const {
    values: backgroundDto,
    handleChange: backHandleChange,
    handlePropValueChange: backPropValueChange,
  } = useForm<BackgroundDTO>({
    greetingSummary: "",
    greetingDetails: "",
    academic: "",
    career: "",
    performance: "",
    researchPapersAndPublications: "",
    awardsAndHonors: "",
    qualification: "",
  }); // 해당 변호사 배경(학력, 자격증, 대표업무 등등)

  const {
    values: formLawyer,
    handleChange,
    handlePropValueChange,
  } = useForm<UpdateLawyer>({
    id: 0,
    name: "",
    enName: "",
    commonCodeMembershipClassificationParentId: 0,
    commonCodeMembershipClassificationChildId: 0,
    trainee: "EMPLOYEE",
    professionalJob: "",
    careerClassification: [],
    associationRegistrationSpecialization: [],
    judicialTrainingClass: 0,
    barExamClass: 0,
    email: "",
    emailUseStatus: "ENABLED",
    branchInformation: 0,
    commonCodeJobTitle: 0,
    jobTitleUseStatus: "DISABLED",

    backgroundDTO: backgroundDto,

    dateOfJoining: undefined,
    dateOfResignation: undefined,
    dateOfBirth: undefined,
    employmentReportDate: undefined,
    enabledCenter: [],
    imagesUrl: "",
    imagesName: "",
    useStatus: "DISABLED",
    business: [],
    orderNumber: 0,
    primaryLawyer: false,
  }); // 해당 변호사 등록 정보

  useEffect(() => {
    Promise.all([
      LawyerSelect(),
      CommonCodeFindByGroupCode(["LAWYER_TYPE_1"], false),
    ]).then(([lawyerResponse, commonCodeResponse]) => {
      const lawyers = lawyerResponse.data as ResultLawyer[];
      const lawyerTypeItems = (commonCodeResponse.data?.["LAWYER_TYPE_1"] ||
        []) as CommonCodeResultProps[];

      // 전체 변호사 불러오기
      setLawyerList(lawyers);
      const editLawyer = lawyers.find((item) => item.id === Number(id));

      backPropValueChange(
        "greetingSummary",
        editLawyer?.backgroundDTO.greetingSummary || ""
      );

      backPropValueChange(
        "greetingDetails",
        editLawyer?.backgroundDTO.greetingDetails || ""
      );

      backPropValueChange("academic", editLawyer?.backgroundDTO.academic || "");

      backPropValueChange("career", editLawyer?.backgroundDTO.career || "");

      backPropValueChange(
        "performance",
        editLawyer?.backgroundDTO.performance || ""
      );

      backPropValueChange(
        "researchPapersAndPublications",
        editLawyer?.backgroundDTO.researchPapersAndPublications || ""
      );

      backPropValueChange(
        "awardsAndHonors",
        editLawyer?.backgroundDTO.awardsAndHonors || ""
      );

      backPropValueChange(
        "qualification",
        editLawyer?.backgroundDTO.qualification || ""
      );

      handlePropValueChange("name", editLawyer?.name || "");
      handlePropValueChange("enName", editLawyer?.enName || "");
      handlePropValueChange(
        "commonCodeMembershipClassificationParentId",
        editLawyer?.commonCodeMembershipClassificationParentId || 0
      );
      handlePropValueChange(
        "commonCodeMembershipClassificationChildId",
        editLawyer?.commonCodeMembershipClassificationChildId || 0
      );

      handlePropValueChange("trainee", editLawyer?.trainee || "TRAINEE");

      handlePropValueChange("career", editLawyer?.career || "");

      handlePropValueChange(
        "professionalJob",
        editLawyer?.professionalJob || ""
      );
      handlePropValueChange(
        "careerClassification",
        editLawyer?.careerClassification || []
      );
      handlePropValueChange(
        "associationRegistrationSpecialization",
        editLawyer?.associationRegistrationSpecialization || []
      );
      handlePropValueChange(
        "judicialTrainingClass",
        editLawyer?.judicialTrainingClass || 0
      );
      handlePropValueChange("barExamClass", editLawyer?.barExamClass || 0);
      handlePropValueChange("email", editLawyer?.email || "");
      handlePropValueChange(
        "emailUseStatus",
        editLawyer?.emailUseStatus || "DISABLED"
      );
      handlePropValueChange(
        "branchInformation",
        editLawyer?.branchInformation || 0
      );
      handlePropValueChange(
        "commonCodeJobTitle",
        editLawyer?.commonCodeJobTitle || 0
      );
      handlePropValueChange(
        "jobTitleUseStatus",
        editLawyer?.jobTitleUseStatus || "ENABLED"
      );
      // handlePropValueChange("backgroundDTO", backgroundDto || "");
      handlePropValueChange(
        "dateOfJoining",
        editLawyer?.dateOfJoining
          ? new Date(editLawyer?.dateOfJoining as Date)
          : undefined
      );
      handlePropValueChange(
        "dateOfResignation",
        editLawyer?.dateOfResignation
          ? new Date(editLawyer?.dateOfResignation as Date)
          : undefined
      );
      handlePropValueChange(
        "dateOfBirth",
        editLawyer?.dateOfBirth
          ? new Date(editLawyer?.dateOfBirth as Date)
          : undefined
      );
      handlePropValueChange(
        "employmentReportDate",
        editLawyer?.employmentReportDate
          ? new Date(editLawyer?.employmentReportDate as Date)
          : undefined
      );

      handlePropValueChange("enabledCenter", editLawyer?.enabledCenter || []);
      handlePropValueChange("imagesUrl", editLawyer?.imagesUrl || "");
      setImageSrc(
        (process.env.NEXT_PUBLIC_IMAGE_URL_V1 as string) +
          (editLawyer?.imagesUrl || "")
      );

      handlePropValueChange("imagesName", editLawyer?.imagesName || "");
      handlePropValueChange("useStatus", editLawyer?.useStatus || "DISABLED");

      handlePropValueChange("business", editLawyer?.business || []);
      // setBusinessItems(editLawyer?.business as number[]);
      // businessCategoryWidget.businessCategories = editLawyer?.business || [];
      businessCategoryWidget.setValues(editLawyer?.business || []);

      handlePropValueChange("orderNumber", editLawyer?.orderNumber || 0);

      setMembershipClassificationOneDepthsItems(lawyerTypeItems);

      const twoDepth =
        lawyerTypeItems?.find(
          (item) =>
            item.id === editLawyer?.commonCodeMembershipClassificationParentId
        )?.children || [];
      setMembershipClassificationTwoDepthsItems(twoDepth);

      //자식 값 없으면 추가
      if (!twoDepth || twoDepth.length > 0) {
        handlePropValueChange(
          "commonCodeMembershipClassificationChildId",
          editLawyer?.commonCodeMembershipClassificationChildId
        ); //초기값 선언
      }

      handlePropValueChange(
        "primaryLawyer",
        editLawyer?.primaryLawyer || false
      );
    });

    CommonCodeSelect().then((response) => {
      //초기 공통 코드 없는 상태로 추가 방지를 위해 막기
      if (response.data.length === 0) {
        alert("공통 코드가 없습니다 추가해주세요");
        history.back();
      }
    });

    //경력 구분
    CommonCodeFindByGroupCode(["CAREER_TYPE_1"], false).then((response) => {
      const careerTypes = response.data?.CAREER_TYPE_1 || [];
      ArrayUtils.Sort.single(careerTypes, "orderNumber", "asc");

      setSelectedData(
        careerTypes.map((item): MultiSelectItem => {
          return {
            id: Number(item.id),
            text: item.name,
          };
        })
      ); // 경력 구분
    });

    CommonCodeFindByGroupCode(["KOREAN_BYEONHUB_2"], false).then((response) => {
      setSelectedData2(
        response.data?.KOREAN_BYEONHUB_2?.map((item): MultiSelectItem => {
          return {
            id: Number(item.id),
            text: item.name,
          };
        }) || []
      ); // 협회등록 전문 분야
    });

    //지사 조회
    selectALLBranches().then((response) => {
      //초기 공통 코드 없는 상태로 추가 방지를 위해 막기
      if (response.data.length === 0) {
        alert("지사 정보가 없습니다 추가해주세요");
        history.back();
      }
      setBranchList(response.data); //지사 전체 불러오기
    });

    //TODO 202504281825 센터 조회 안되는 원인 발생 이유 모름 확인후 주석제거후 다시 처리해야됨
    //센터 조회
    CenterInformationSelect().then((response) => {
      //초기 공통 코드 없는 상태로 추가 방지를 위해 막기
      if (response.data.length === 0) {
        alert("지사 정보가 없습니다 추가해주세요");
        history.back();
      }
      // setCenterList(response.data); //지사 전체 불러오기
      setCenterList(
        response.data.map((item): MultiSelectItem => {
          return {
            id: item.id,
            text: item.description || "",
          };
        })
      ); //지사 전체 불러오기
    });

    CommonCodeFindByGroupCode(["BRANCH_TYPE_1"]).then((response) => {
      setCheckData(
        response.data?.BRANCH_TYPE_1?.map(
          (item): DataType => ({
            id: item.id,
            text: item.name,
          })
        ) || []
      ); //공통 코드 그룹코드 값 가져오기
    });
  }, []);

  //순서 체크
  // const checkOrderNumber = () => {
  //   if (formLawyer.orderNumber) {
  //     lawyerList.map((item) => {
  //       if (item.orderNumber === formLawyer.orderNumber) {
  //         setShowMessage(true);
  //         return false;
  //       }
  //     });
  //   }
  // };

  //이미지 불러오기 상태 관리
  const [imageSrc, setImageSrc] = useState<string | StaticImageData>(uploadImg);

  //파일
  const [lawyerImageFile, setLawyerImageFile] = useState<File>();

  //이미지 base64값으로 반환
  function fileToBase64(file: File) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        // Base64 문자열 부분만 추출
        const base64String = reader.result as string;
        setImageSrc(base64String);
        resolve(base64String);
      };

      reader.onerror = (error) => {
        reject("파일을 읽는 중에 오류가 발생했습니다: " + error);
      };

      reader.readAsDataURL(file); // 파일을 Data URL로 읽기
    });
  }

  //공개,비공개 구분 임시 데이터
  const stateItems: DataType[] = [
    { id: "ENABLED", text: "공개" },
    { id: "DISABLED", text: "비공개" },
  ];

  //form 데이터 검증
  const validation = (formLawyer: UpdateLawyer): string | boolean => {
    let errorMessage = undefined;

    if (!(formLawyer.enabledCenter?.length || [].length > 0))
      errorMessage = "v노출 사이트을 선택해주세요.";
    // if (!formLawyer.email) errorMessage = "이메일을 선택해주세요.";
    // if (!formLawyer.dateOfResignation) errorMessage = "퇴사일을 선택해주세요.";
    // if (!formLawyer.dateOfJoining) errorMessage = "v입사일을 선택해주세요.";
    // if (!formLawyer.backgroundDTO.qualification)
    //   errorMessage = "자격 취득을 입력해주세요.";
    // if (!formLawyer.backgroundDTO.awardsAndHonors)
    //   errorMessage = "수상 실적을 입력해주세요.";
    // if (!formLawyer.backgroundDTO.researchPapersAndPublications)
    //   errorMessage = "논문 및 저서을 입력해주세요.";
    // if (!formLawyer.backgroundDTO.performance)
    //   errorMessage = "주요 업무 실적을 입력해주세요.";
    // if (!formLawyer.backgroundDTO.career) errorMessage = "경력을 입력해주세요.";
    // if (!formLawyer.backgroundDTO.academic)
    //   errorMessage = "학력을 입력해주세요.";
    // if (!formLawyer.backgroundDTO.greetingDetails)
    //   errorMessage = "세부 내용을 입력해주세요.";
    // if (!formLawyer.backgroundDTO.greetingSummary)
    //   errorMessage = "인사말 요약을 입력해주세요.";
    // if (!formLawyer.branchInformation)
    //   errorMessage = "소속사무소를 선택해주세요.";
    // if (!formLawyer.email) errorMessage = "이메일을 입력해주세요.";
    // if (!formLawyer.barExamClass) errorMessage = "변호사 시험을 입력해주세요.";
    // if (!formLawyer.judicialTrainingClass)
    //   errorMessage = "사법연수원 기수를 입력해주세요.";
    // if (!formLawyer.commonCodeMembershipClassificationParentId)
    //   errorMessage = "구성원 구분을 선택해주세요.";
    // if (!formLawyer.commonCodeMembershipClassificationChildId)
    //   errorMessage = "구성원 구분을 선택해주세요.";
    // if (!formLawyer.dateOfBirth) errorMessage = "생년월일을 선택해주세요.";
    // if (!formLawyer.enName) errorMessage = "영문 이름이 없습니다.";
    if (!formLawyer.name) errorMessage = "한글 이름이 없습니다.";

    if (errorMessage) return errorMessage;
    return true;
  };

  return (
    <>
      {/*<CustomMessage*/}
      {/*  message={*/}
      {/*    `‘${formLawyer.orderNumber}’은 다른 구성원 정보가 등록되어 있습니다.\n` +*/}
      {/*    `기존 등록되어있던 구성원보다\n` +*/}
      {/*    `먼저 노출되도록 설정하시겠습니까?`*/}
      {/*  }*/}
      {/*  show={showMessage}*/}
      {/*  onChange={setShowMessage}>*/}
      {/*  <PrimaryButton title={"재입력"} onClick={() => setShowMessage(false)} />*/}
      {/*  <PrimaryButton*/}
      {/*    title={"순서 적용"}*/}
      {/*    onClick={() => setShowMessage(false)}*/}
      {/*  />*/}
      {/*</CustomMessage>*/}
      <SaveContainerBox<UpdateLawyer>
        title={"구성원(센터) 정보 등록/수정"}
        initialValues={{} as UpdateLawyer}
        onSave={async (data) => {
          const formData = new FormData();
          data.business = businessCategoryWidget.getValues();

          // 1. dto json 데이터
          formData.append(
            "lawyerData",
            new Blob([JSON.stringify(data, ApiConvertUtil)], {
              type: "application/json",
            })
          );

          // 2. 업로드 파일
          if (lawyerImageFile) {
            formData.append("images", lawyerImageFile);
          }

          try {
            // const response = await LawyerInsert(data); // 비동기 함수 실행
            const response = await MultiPartLawyerUpdate(Number(id), formData); // 비동기 함수 실행

            if (response.code === 200) {
              location.href = "/lawyer"; // 상태 코드가 200일 때 페이지 이동
            } else {
              alert("처리가 실패했습니다. 상태 코드:" + response.code);
              console.error("처리가 실패했습니다. 상태 코드:", response.code);
              // location.href = "/lawyer";
            }
          } catch (error) {
            alert("서버 요청 중 오류가 발생했습니다:" + error);
            console.error("서버 요청 중 오류가 발생했습니다:", error);
            // location.href = "/lawyer";
          }
        }}
        validation={() => {
          formLawyer.backgroundDTO = backgroundDto;
          let errorMessage;
          if ((errorMessage = validation(formLawyer))) return errorMessage;
          return true;
        }}
        state={formLawyer}>
        <Input type={"hidden"} name={"commonCodeSeq"} onChange={handleChange} />
        <TextGroup>
          <LabelFieldBox
            title={"프로필 사진"}
            contentsClassName={`flex gap-[1rem] items-center`}
            isError={false}>
            <Image
              src={imageSrc}
              alt="uploadImg"
              className="w-[20rem] h-[31rem]"
              unoptimized
              width={200}
              height={310}
            />
          </LabelFieldBox>
          <LabelFieldBox
            title={"이름"}
            required={true}
            contentsClassName={`flex gap-[1rem] items-center`}
            isError={false}>
            <Input
              className={"flex-none w-[38rem] h-[4.8rem]"}
              placeholder={"한글"}
              name={"name"}
              value={formLawyer.name || ""}
              onChange={handleChange}
              disabled={true}
            />
            <Input
              className={"flex-none w-[38rem] h-[4.8rem]"}
              placeholder={"영문"}
              name={"enName"}
              value={formLawyer.enName || ""}
              onChange={handleChange}
              disabled={true}
            />
          </LabelFieldBox>

          <LabelFieldBox title={"인사말"}>
            <div className={"flex flex-col gap-[2rem]"}>
              <div className={"flex flex-col gap-[1rem]"}>
                <span className={"text-2xl text-gray-800"}>인사말 요약</span>
                <TextAreaAutoReSize
                  name={"greetingSummary"}
                  defaultValue={backgroundDto.greetingSummary}
                  onChange={backHandleChange}
                  rows={3}
                  className={
                    "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
                  }
                />
              </div>
              <div className={"flex flex-col gap-[1rem]"}>
                <span className={"text-2xl text-gray-800"}>세부 내용</span>
                <TextAreaAutoReSize
                  name={"greetingDetails"}
                  value={backgroundDto.greetingDetails}
                  onChange={backHandleChange}
                  rows={3}
                  className={
                    "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
                  }
                />
              </div>
            </div>
          </LabelFieldBox>

          <LabelFieldBox title={"학력"}>
            <TextAreaAutoReSize
              name={"academic"}
              value={backgroundDto.academic}
              onChange={backHandleChange}
              rows={3}
              className={
                "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
              }
            />
          </LabelFieldBox>

          <LabelFieldBox title={"경력"}>
            <TextAreaAutoReSize
              name={"career"}
              value={backgroundDto.career}
              onChange={backHandleChange}
              rows={3}
              className={
                "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
              }
            />
          </LabelFieldBox>

          <LabelFieldBox title={"주요 업무 실적"}>
            <TextAreaAutoReSize
              name={"performance"}
              value={backgroundDto.performance}
              onChange={backHandleChange}
              rows={3}
              className={
                "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
              }
            />
          </LabelFieldBox>

          <LabelFieldBox title={"논문 및 저서"}>
            <TextAreaAutoReSize
              name={"researchPapersAndPublications"}
              value={backgroundDto.researchPapersAndPublications}
              onChange={backHandleChange}
              rows={3}
              className={
                "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
              }
            />
          </LabelFieldBox>

          <LabelFieldBox title={"수상 실적"}>
            <TextAreaAutoReSize
              name={"awardsAndHonors"}
              value={backgroundDto.awardsAndHonors}
              onChange={backHandleChange}
              rows={3}
              className={
                "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
              }
            />
          </LabelFieldBox>

          <LabelFieldBox title={"자격 취득"}>
            <TextAreaAutoReSize
              name={"qualification"}
              value={backgroundDto.qualification}
              onChange={backHandleChange}
              rows={3}
              className={
                "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
              }
            />
          </LabelFieldBox>
        </TextGroup>
        {/*</form>*/}
      </SaveContainerBox>
    </>
  );
};

export default LawyerForm;
