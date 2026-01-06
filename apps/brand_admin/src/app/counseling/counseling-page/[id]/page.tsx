// "use client";
// import * as React from "react";
// import { useEffect, useState } from "react";
// import { LabelFieldBox, SaveContainerBox, TextGroup } from "@/components/box";
// import { Input, Select } from "@/components/inputs";
// import useForm from "@/hooks/useForm";
// import {
//   CommonCodeFindByGroupCode,
//   CommonCodeResultProps,
//   CommonCodeSelect,
// } from "@/app/api/service/commonCodeApi";
// import { MultiSelectItem } from "@/app/lawyer/types";
// import { useParams, useRouter } from "next/navigation";
// import { CenterInformationSelect } from "@/app/api/service/centerInformationApi";
// import {
//   CounselingSelect,
//   CounselingSelectById,
//   CounselingUpdate,
//   ResultCounseling,
//   UpdateCounseling,
// } from "@/app/api/service/counseling/counselingApi";
// import TextAreaAutoReSize from "@/components/inputs/TextAreaAutoReSize";
//
// const CounselingPageForm = () => {
//   const { id } = useParams<{ id: string }>(); //파라미터로 넘어오 값
//   const route = useRouter();
//   const [, setCommonCodeData] = useState<CommonCodeResultProps[]>([]); //공통 코드 가져오기
//   const [, setCenterList] = useState<MultiSelectItem[]>([]); //센터 정보 가져오기
//   const [
//     commonCodeTypeBusinessParentCategoryCode,
//     setCommonCodeTypeBusinessParentCategoryCode,
//   ] = useState<CommonCodeResultProps[]>([]);
//
//   const [
//     commonCodeTypeBusinessChildCategoryCode,
//     setCommonCodeTypeBusinessChildCategoryCode,
//   ] = useState<CommonCodeResultProps[]>([]);
//   const [commonCodeTypeRegionCode, setCommonCodeTypeRegionCode] = useState<
//     CommonCodeResultProps[]
//   >([]);
//
//   const [counselingTypeCode, setCounselingTypeCode] = useState<
//     CommonCodeResultProps[]
//   >([]);
//
//   const [counselingStatusCode, setCounselingStatusCode] = useState<
//     CommonCodeResultProps[]
//   >([]);
//
//   const {
//     values: formCounselingPage,
//     handleChange,
//     handlePropValueChange,
//   } = useForm<UpdateCounseling>({
//     id: 0,
//
//     /** 상담 페이지 타입(페이지별 상담, 1:1 상담) */
//     counselingPageType: "COUNSELING_PAGE",
//
//     /** 지역 */
//     regionCode: "SEOUL",
//
//     /** 상담 타입 ex) 1:1상담, 화상 상담, 전화 상담 등등 */
//     counselingType: "PHONE",
//
//     /** 상담 상태 ex) 대기중, 예약완료, 부재 등등 */
//     counselingStatus: "PENDING",
//     /** 메뉴 아이디 */
//     menuId: 0,
//
//     /** 이름 */
//     name: "",
//
//     /** 내용 */
//     content: "",
//
//     /** 전화번호 */
//     phone: "",
//
//     /** 상담분야(업무분야 1차) */
//     businessParentId: 0,
//
//     /** 상담분야(업무분야 2차) */
//     businessChildId: 0,
//
//     /** 개인정보 보호 동의 */
//     privacy: "",
//
//     /** 문의페이지 */
//     url: "",
//
//     /** 문의 코드 */
//     code: "",
//
//     /** 유입경로 */
//     inflowPath: "",
//
//     /** 결제 금액 */
//     price: 0,
//
//     /** 상담사 */
//     counselorName: "",
//
//     /** 메모 */
//     memo: "",
//   }); // 상당 점보 수정 정보
//
//   useEffect(() => {
//     Promise.all([
//       CounselingSelectById(Number(id)),
//       CommonCodeFindByGroupCode(
//         [
//           "BUSINESS_CATEGORY_1",
//           "REGION_CODE",
//           "COUNSELING_TYPE",
//           "COUNSELING_STATUS",
//         ],
//         false
//       ),
//     ]).then(([counselingPageResponse, commonCodeResponse]) => {
//       const couselingPages = counselingPageResponse.data as ResultCounseling;
//
//       //상담 정보
//       const editCounselingPage = couselingPages;
//
//       //업무분야 1차
//       setCommonCodeTypeBusinessParentCategoryCode(
//         commonCodeResponse.data?.BUSINESS_CATEGORY_1 || []
//       );
//       //업무 분야 2차 1차에 해당되는 내용만
//       setCommonCodeTypeBusinessChildCategoryCode(
//         commonCodeResponse.data?.BUSINESS_CATEGORY_1?.find(
//           (item) => item.id === editCounselingPage?.businessParentId
//         )?.children.map((item) => {
//           return {
//             ...item,
//           };
//         }) || []
//       );
//
//       console.log(
//         "commonCodeTypeBusinessChildCategoryCode",
//         commonCodeTypeBusinessChildCategoryCode
//       );
//
//       setCounselingTypeCode(commonCodeResponse.data?.COUNSELING_TYPE || []);
//       setCounselingStatusCode(commonCodeResponse.data?.COUNSELING_STATUS || []);
//       //지역
//       setCommonCodeTypeRegionCode(commonCodeResponse.data?.REGION_CODE || []);
//
//       //데이터 할당
//       handlePropValueChange("id", editCounselingPage?.id || 0);
//       handlePropValueChange("name", editCounselingPage?.name || "");
//       handlePropValueChange("phone", editCounselingPage?.phone || "");
//       handlePropValueChange("content", editCounselingPage?.content || "");
//       handlePropValueChange("memo", editCounselingPage?.memo || "");
//       handlePropValueChange(
//         "counselingPageType",
//         editCounselingPage?.counselingPageType || ""
//       );
//       // TODO 주임님 수정하셔야 돼요 !!!! ㅜㅜㅜㅜ 흑흑흑흑
//       handlePropValueChange(
//         "regionCode",
//         editCounselingPage?.regionCode || "SEOUL"
//       );
//       handlePropValueChange("code", editCounselingPage?.code || "");
//       handlePropValueChange(
//         "counselingType",
//         editCounselingPage?.counselingType || ""
//       );
//       handlePropValueChange(
//         "counselingStatus",
//         editCounselingPage?.counselingStatus || ""
//       );
//       handlePropValueChange(
//         "businessParentId",
//         editCounselingPage?.businessParentId || ""
//       );
//       handlePropValueChange(
//         "businessChildId",
//         editCounselingPage?.businessChildId || ""
//       );
//       handlePropValueChange("inflowPath", editCounselingPage?.inflowPath || "");
//       handlePropValueChange(
//         "counselorName",
//         editCounselingPage?.counselorName || ""
//       );
//     });
//
//     CommonCodeSelect().then((response) => {
//       //초기 공통 코드 없는 상태로 추가 방지를 위해 막기
//       if (response.data.length === 0) {
//         alert("공통 코드가 없습니다 추가해주세요");
//         history.back();
//       }
//
//       setCommonCodeData(response.data); // 전체 공통코드 불러오기
//     });
//
//     //센터 조회
//     CenterInformationSelect().then((response) => {
//       //초기 공통 코드 없는 상태로 추가 방지를 위해 막기
//       if (response.data.length === 0) {
//         alert("지사 정보가 없습니다 추가해주세요");
//         history.back();
//       }
//       // setCenterList(response.data); //지사 전체 불러오기
//       setCenterList(
//         response.data.map((item): MultiSelectItem => {
//           return {
//             id: item.id,
//             text: item.description || "",
//           };
//         })
//       ); //지사 전체 불러오기
//     });
//   }, []);
//
//   return (
//     <>
//       <SaveContainerBox<UpdateCounseling>
//         title={"상담신청 정보(페이지별 상담)"}
//         initialValues={{} as UpdateCounseling}
//         redirectUrl={"./"}
//         onSave={async (data) => {
//           try {
//             const response = await CounselingUpdate(Number(id), data); // 비동기 함수 실행
//
//             if (response.code === 200) {
//               location.href = "/counseling/counseling-page/" + Number(id); // 상태 코드가 200일 때 페이지 이동
//             } else {
//               alert("처리가 실패했습니다. 상태 코드:" + response.code);
//               console.error("처리가 실패했습니다. 상태 코드:", response.code);
//               location.href = "/counseling/counseling-page/" + Number(id);
//             }
//           } catch (error) {
//             alert("서버 요청 중 오류가 발생했습니다:" + error);
//             console.error("서버 요청 중 오류가 발생했습니다:", error);
//             location.href = "/counseling/counseling-page";
//           }
//         }}
//         validation={() => true}
//         state={formCounselingPage}>
//         <TextGroup>
//           <LabelFieldBox title={"문의 코드"}>
//             <Input
//               name={"code"}
//               className={"flex-none w-[38rem] h-[4.8rem]"}
//               onChange={handleChange}
//               value={formCounselingPage.code || ""}
//               disabled={true}
//             />
//           </LabelFieldBox>
//           <LabelFieldBox
//             title={"상담방법"}
//             contentsClassName={`flex gap-[1rem] items-center`}>
//             <div className={"flex gap-[5rem] items-center"}>
//               <Select
//                 name={"counselingType"}
//                 className={"w-[41.2rem] h-[4.8rem] rounded-[1.5rem]"}
//                 items={counselingTypeCode}
//                 textKey={"name"}
//                 value={formCounselingPage.counselingType}
//                 onChange={handleChange}
//               />
//             </div>
//           </LabelFieldBox>
//           <LabelFieldBox
//             title={"신청상태"}
//             contentsClassName={`flex gap-[1rem] items-center`}>
//             <div className={"flex gap-[5rem] items-center"}>
//               <Select
//                 name={"counselingStatus"}
//                 className={"w-[41.2rem] h-[4.8rem] rounded-[1.5rem]"}
//                 items={counselingStatusCode}
//                 textKey={"name"}
//                 value={formCounselingPage.counselingStatus}
//                 onChange={handleChange}
//               />
//             </div>
//           </LabelFieldBox>
//           <LabelFieldBox title={"이름"}>
//             <Input
//               name={"name"}
//               className={"flex-none w-[38rem] h-[4.8rem]"}
//               onChange={handleChange}
//               value={formCounselingPage.name || "-"}
//               disabled={true}
//             />
//           </LabelFieldBox>
//           <LabelFieldBox title={"전화번호"}>
//             <Input
//               name={"phone"}
//               className={"flex-none w-[38rem] h-[4.8rem]"}
//               onChange={handleChange}
//               value={formCounselingPage.phone || "-"}
//               disabled={true}
//             />
//           </LabelFieldBox>
//           <LabelFieldBox title={"지역"}>
//             <Select
//               name={"regionCode"}
//               className={"w-[41.2rem] h-[4.8rem] rounded-[1.5rem]"}
//               items={commonCodeTypeRegionCode || []}
//               textKey={"name"}
//               value={formCounselingPage.regionCode}
//               onChange={handleChange}
//             />
//           </LabelFieldBox>
//           <LabelFieldBox title={"업무분야1차"}>
//             <Select
//               name={"businessParentId"}
//               className={"w-[41.2rem] h-[4.8rem] rounded-[1.5rem]"}
//               disabled={true}
//               items={commonCodeTypeBusinessParentCategoryCode || []}
//               textKey={"name"}
//               value={formCounselingPage.businessParentId}
//               onChange={handleChange}
//             />
//           </LabelFieldBox>
//
//           <LabelFieldBox title={"업무분야2차"}>
//             <Select
//               name={"businessChildId"}
//               className={"w-[41.2rem] h-[4.8rem] rounded-[1.5rem]"}
//               items={commonCodeTypeBusinessChildCategoryCode || []}
//               textKey={"name"}
//               value={
//                 formCounselingPage.businessChildId > 0
//                   ? formCounselingPage.businessChildId
//                   : commonCodeTypeBusinessChildCategoryCode?.[0]?.id
//               }
//               onChange={handleChange}
//             />
//           </LabelFieldBox>
//
//           <LabelFieldBox title={"유입경로"}>
//             <Select
//               name={"inflowPath"}
//               className={"w-[41.2rem] h-[4.8rem] rounded-[1.5rem]"}
//               items={[
//                 { id: "ALL", name: "전체" },
//                 { id: "BLOG", name: "블로그" },
//                 { id: "POWER_CONTENT", name: "파워컨텐츠" },
//                 { id: "NAVER_CAFE", name: "네이버카페" },
//                 { id: "DAUM_CAFE", name: "다음카페" },
//                 { id: "TISTORY", name: "티스토리 블로그" },
//                 { id: "GOOGLE", name: "구글" },
//                 { id: "FACEBOOK", name: "페이스북" },
//                 { id: "INSTAGRAM", name: "인스타그램" },
//                 { id: "DANGGEUN", name: "당근마켓" },
//               ]}
//               textKey={"name"}
//               value={formCounselingPage.inflowPath}
//               onChange={handleChange}
//             />
//           </LabelFieldBox>
//
//           <LabelFieldBox title={"상담사"}>
//             <Input
//               name={"counselorName"}
//               className={"flex-none w-[38rem] h-[4.8rem]"}
//               onChange={handleChange}
//               value={formCounselingPage.counselorName || ""}
//             />
//           </LabelFieldBox>
//
//           <LabelFieldBox title={"상담 내용"}>
//             <TextAreaAutoReSize
//               name={"content"}
//               value={formCounselingPage.content || ""}
//               onChange={handleChange}
//               rows={3}
//               className={
//                 "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
//               }
//               disabled={true}
//             />
//           </LabelFieldBox>
//
//           <LabelFieldBox title={"메모"}>
//             <TextAreaAutoReSize
//               name={"memo"}
//               value={formCounselingPage.memo || ""}
//               onChange={handleChange}
//               rows={3}
//               className={
//                 "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
//               }
//             />
//           </LabelFieldBox>
//         </TextGroup>
//         {/*</form>*/}
//       </SaveContainerBox>
//     </>
//   );
// };
//
// export default CounselingPageForm;
"use client";

import React, { useEffect, useState } from "react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useRouter } from "next/navigation";
import {
  CommonCodeFindByGroupCode,
  CommonCodeResultProps,
} from "@/app/api/service/commonCodeApi";
import {
  Counseling,
  CounselingSelectById,
  CounselingUpdate,
  UpdateCounseling,
} from "@/app/api/service/counseling/counselingApi";
import { DataType, Input, Select } from "@/components/inputs";
import { LabelFieldBox, SaveContainerBox, TextGroup } from "@/components/box";
import TextAreaAutoReSize from "@/components/inputs/TextAreaAutoReSize";

const CounselingSchema = z.object({
  id: z.number().nullish(), // 숫자 또는 null/undefined 허용
  counselingPageType: z.string().nullish(), // 문자열 또는 null/undefined
  regionCode: z.string().nullish(),
  code: z.string().nullish(),
  counselingType: z.string().nullish(),
  counselingStatus: z.string().nullish(),
  name: z.string().nullish(),
  phone: z.string().nullish(),
  businessParentId: z.number().nullish(),
  businessChildId: z.number().nullish(),
  inflowPath: z.string().nullish(),
  counselorName: z.string().nullish(),
  content: z.string().nullish(),
  memo: z.string().nullish(),
});

type CounselingFormValues = z.infer<typeof CounselingSchema>;

const CounselingPageForm = () => {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();

  const [commonCodeData, setCommonCodeData] = useState<
    Record<string, CommonCodeResultProps[]> | undefined
  >({});

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    control,
  } = useForm<CounselingFormValues>({
    resolver: zodResolver(CounselingSchema),
  });

  const fetchData = async () => {
    try {
      const [counselingResponse, commonCodeResponse] = await Promise.all([
        CounselingSelectById(Number(id)),
        CommonCodeFindByGroupCode(
          [
            "BUSINESS_CATEGORY_1",
            "REGION_CODE",
            "COUNSELING_TYPE",
            "COUNSELING_STATUS",
          ],
          false
        ),
      ]);

      setCommonCodeData(commonCodeResponse.data);

      // Pre-fill form fields
      const counselingValues = counselingResponse.data;
      Object.keys(counselingValues).forEach((key) => {
        setValue(
          key as keyof CounselingFormValues,
          counselingValues[key as keyof CounselingFormValues]
        );
      });
    } catch (error) {
      console.error("서버 요청 중 오류가 발생했습니다:", error);
      alert("데이터를 불러오는 중 오류가 발생했습니다.");
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  // const onSubmit: SubmitHandler<CounselingFormValues> = async (
  //   data: Counseling
  // ) => {
  //   try {
  //     const response = await CounselingUpdate(Number(id), data);
  //     if (response.code === 200) {
  //       router.push(`/counseling/counseling-page/${id}`);
  //     } else {
  //       alert(`처리가 실패했습니다. 상태 코드: ${response.code}`);
  //     }
  //   } catch (error) {
  //     console.error("Error during submission:", error);
  //     alert("서버 요청 중 오류가 발생했습니다.");
  //   }
  // };

  // return (
  //   <form onSubmit={handleSubmit(onSubmit)}>
  //     {/* Field Components */}
  //     <div>
  //       <label>이름</label>
  //       <Input {...register("name")} className="w-full" />
  //       {errors.name && <p className="text-red-500">{errors?.name.message}</p>}
  //     </div>
  //
  //     <div>
  //       <label>전화번호</label>
  //       <Input {...register("phone")} className="w-full" />
  //       {errors.phone && <p className="text-red-500">{errors.phone.message}</p>}
  //     </div>
  //
  //     <div>
  //       <label>상담방법</label>
  //       <Select
  //         {...register("counselingType")}
  //         items={commonCodeData || []}
  //         className="w-full"
  //       />
  //       {errors.counselingType && (
  //         <p className="text-red-500">{errors.counselingType.message}</p>
  //       )}
  //     </div>
  //
  //     <div>
  //       <label>상담상태</label>
  //       <Select
  //         {...register("counselingStatus")}
  //         items={commonCodeData?.COUNSELING_STATUS || []}
  //         className="w-full"
  //       />
  //       {errors.counselingStatus && (
  //         <p className="text-red-500">{errors.counselingStatus.message}</p>
  //       )}
  //     </div>
  //
  //     <div>
  //       <label>지역</label>
  //       <Select
  //         {...register("regionCode")}
  //         items={commonCodeData?.REGION_CODE || []}
  //         className="w-full"
  //       />
  //       {errors.regionCode && (
  //         <p className="text-red-500">{errors.regionCode.message}</p>
  //       )}
  //     </div>
  //
  //     <div>
  //       <label>상담 내용</label>
  //       <textarea
  //         {...register("content")}
  //         className="w-full h-32 border-gray-300 rounded"
  //       />
  //       {errors.content && (
  //         <p className="text-red-500">{errors.content.message}</p>
  //       )}
  //     </div>
  //
  //     <button
  //       type="submit"
  //       className="bg-blue-500 text-white py-2 px-4 rounded mt-4">
  //       저장
  //     </button>
  //   </form>
  // );
  return (
    <>
      <SaveContainerBox<UpdateCounseling>
        title={"상담신청 정보(페이지별 상담)"}
        initialValues={{} as UpdateCounseling}
        onSubmit={handleSubmit(async (data) => {
          try {
            const response = await CounselingUpdate(
              Number(id),
              data as UpdateCounseling
            ); // 비동기 함수 실행

            if (response.code === 200) {
              location.href = "/counseling/counseling-page/" + Number(id); // 상태 코드가 200일 때 페이지 이동
            } else {
              alert("처리가 실패했습니다. 상태 코드:" + response.code);
              console.error("처리가 실패했습니다. 상태 코드:", response.code);
              location.href = "/counseling/counseling-page/" + Number(id);
            }
          } catch (error) {
            alert("서버 요청 중 오류가 발생했습니다:" + error);
            console.error("서버 요청 중 오류가 발생했습니다:", error);
            location.href = "/counseling/counseling-page";
          }
        })}
        validation={() => true}>
        <TextGroup>
          <LabelFieldBox
            title={"문의 코드"}
            isError={!!errors.code}
            message={errors.code?.message}>
            <Input
              {...register("code")}
              name={"code"}
              className={"flex-none w-[38rem] h-[4.8rem]"}
              // onChange={handleChange}
              // value={formCounselingPage.code || ""}
              disabled={true}
            />
          </LabelFieldBox>
          <LabelFieldBox
            title={"상담방법"}
            contentsClassName={`flex gap-[1rem] items-center`}>
            <div className={"flex gap-[5rem] items-center"}>
              <Controller
                name="counselingType"
                control={control}
                render={({ field }) => (
                  <Select
                    items={commonCodeData?.COUNSELING_TYPE as DataType[]}
                    textKey={"name"}
                    value={
                      field.value === null
                        ? Number(commonCodeData?.COUNSELING_TYPE?.[0]?.id) || ""
                        : field.value
                    }
                    className={"flex-none w-[38rem] h-[4.8rem] z-10"}
                    onChange={(item) => {
                      const value =
                        item.currentTarget.value === ""
                          ? null
                          : item.currentTarget.value;
                      field.onChange(value); // Hook Form에도 값 업데이트
                    }}
                  />
                )}
              />
            </div>
          </LabelFieldBox>
          <LabelFieldBox
            title={"신청상태"}
            contentsClassName={`flex gap-[1rem] items-center`}>
            <div className={"flex gap-[5rem] items-center"}>
              <Controller
                name="counselingStatus"
                control={control}
                render={({ field }) => (
                  <Select
                    items={commonCodeData?.COUNSELING_STATUS as DataType[]}
                    textKey={"name"}
                    value={
                      field.value === null
                        ? Number(commonCodeData?.COUNSELING_STATUS?.[0]?.id) ||
                          ""
                        : field.value
                    }
                    className={"flex-none w-[38rem] h-[4.8rem] z-10"}
                    onChange={(item) => {
                      const value =
                        item.currentTarget.value === ""
                          ? null
                          : item.currentTarget.value;
                      field.onChange(value); // Hook Form에도 값 업데이트
                    }}
                  />
                )}
              />
            </div>
          </LabelFieldBox>
          <LabelFieldBox title={"이름"}>
            <Input
              {...register("name")}
              name={"name"}
              className={"flex-none w-[38rem] h-[4.8rem]"}
              disabled={true}
            />
          </LabelFieldBox>
          <LabelFieldBox title={"전화번호"}>
            <Input
              {...register("phone")}
              name={"phone"}
              className={"flex-none w-[38rem] h-[4.8rem]"}
              disabled={true}
            />
          </LabelFieldBox>
          <LabelFieldBox title={"지역"}>
            <Controller
              name="regionCode"
              control={control}
              render={({ field }) => (
                <Select
                  items={commonCodeData?.REGION_CODE as DataType[]}
                  textKey={"name"}
                  value={
                    field.value === null
                      ? Number(commonCodeData?.REGION_CODE?.[0]?.id) || ""
                      : field.value
                  }
                  className={"flex-none w-[38rem] h-[4.8rem] z-10"}
                  onChange={(item) => {
                    const value =
                      item.currentTarget.value === ""
                        ? null
                        : item.currentTarget.value;
                    field.onChange(value); // Hook Form에도 값 업데이트
                  }}
                />
              )}
            />
          </LabelFieldBox>
          <LabelFieldBox title={"업무분야1차"}>
            <Controller
              name="businessParentId"
              control={control}
              render={({ field }) => (
                <Select
                  items={
                    commonCodeData?.BUSINESS_CATEGORY_1?.filter(
                      (data) => data.useStatus === "ENABLED"
                    ) as DataType[]
                  }
                  textKey={"name"}
                  value={
                    field.value === null
                      ? Number(
                          commonCodeData?.BUSINESS_CATEGORY_1?.filter(
                            (data) => data.useStatus === "ENABLED"
                          )?.[0]?.id
                        ) || ""
                      : field.value
                  }
                  className={"flex-none w-[38rem] h-[4.8rem] z-10"}
                  onChange={(item) => {
                    const value =
                      item.currentTarget.value === ""
                        ? null
                        : Number(item.currentTarget.value);
                    field.onChange(value); // Hook Form에도 값 업데이트
                  }}
                />
              )}
            />
          </LabelFieldBox>

          <LabelFieldBox title={"업무분야2차"}>
            <Controller
              name="businessChildId"
              control={control}
              render={({ field }) => (
                <Select
                  items={
                    commonCodeData?.BUSINESS_CATEGORY_1?.find(
                      (item) => item.id === watch("businessParentId")
                    )?.children.map((item) => {
                      return {
                        ...item,
                      };
                    }) || []
                  }
                  textKey={"name"}
                  value={
                    field.value === null
                      ? Number(commonCodeData?.BUSINESS_CATEGORY_1?.[0]?.id) ||
                        ""
                      : field.value
                  }
                  className={"flex-none w-[38rem] h-[4.8rem] z-10"}
                  onChange={(item) => {
                    const value =
                      item.currentTarget.value === ""
                        ? null
                        : Number(item.currentTarget.value);
                    field.onChange(value); // Hook Form에도 값 업데이트
                  }}
                />
              )}
            />
          </LabelFieldBox>

          <LabelFieldBox title={"유입경로"}>
            <Controller
              name="inflowPath"
              control={control}
              render={({ field }) => (
                <Select
                  items={[
                    { id: "ALL", name: "전체" },
                    { id: "BLOG", name: "블로그" },
                    { id: "POWER_CONTENT", name: "파워컨텐츠" },
                    { id: "NAVER_CAFE", name: "네이버카페" },
                    { id: "DAUM_CAFE", name: "다음카페" },
                    { id: "TISTORY", name: "티스토리 블로그" },
                    { id: "GOOGLE", name: "구글" },
                    { id: "FACEBOOK", name: "페이스북" },
                    { id: "INSTAGRAM", name: "인스타그램" },
                    { id: "DANGGEUN", name: "당근마켓" },
                  ]}
                  textKey={"name"}
                  value={field.value || ""}
                  className={"flex-none w-[38rem] h-[4.8rem] z-10"}
                  onChange={(item) => {
                    const value =
                      item.currentTarget.value === ""
                        ? null
                        : item.currentTarget.value;
                    field.onChange(value); // Hook Form에도 값 업데이트
                  }}
                />
              )}
            />
          </LabelFieldBox>

          <LabelFieldBox title={"상담사"}>
            <Input
              {...register("counselorName")}
              name={"counselorName"}
              className={"flex-none w-[38rem] h-[4.8rem]"}
            />
          </LabelFieldBox>

          <LabelFieldBox title={"상담 내용"}>
            <TextAreaAutoReSize
              {...register("content")}
              name={"content"}
              // value={formCounselingPage.content || ""}
              // onChange={handleChange}
              rows={3}
              className={
                "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
              }
              disabled={true}
              value={watch("content") || "content"}
            />
          </LabelFieldBox>

          <LabelFieldBox title={"메모"}>
            <Controller
              name="memo"
              control={control}
              render={({ field }) => (
                <TextAreaAutoReSize
                  rows={3}
                  className={
                    "w-[120rem] h-[7.6rem] rounded-[0.5rem] bg-[#FFFFFF] border-gray-200 border-[0.1rem] resize-vertical text-2xl"
                  }
                  value={watch("memo") || ""}
                  onChange={(e) => {
                    const value = e.currentTarget.value;
                    field.onChange(value);
                  }}
                />
              )}
            />
          </LabelFieldBox>
        </TextGroup>
        {/*</form>*/}
      </SaveContainerBox>
    </>
  );
};

export default CounselingPageForm;
