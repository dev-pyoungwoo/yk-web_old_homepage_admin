"use client";

import {
  Lawyer,
  LawyerDeleteAll,
  LawyerSelect,
  ResultLawyer,
} from "@/app/api/service/lawyerApi";
import LawyerGrid from "@/components/grid/DefaultGrid";
import { ColDef, ValueFormatterParams } from "ag-grid-community";
import * as React from "react";
import { useEffect, useState } from "react";
import PageNation from "@/components/box/PageNation";
import TitleBox from "@/components/box/TitleBox";
import primary_plus from "../../../public/icon/circle-plus-primary.svg";
import InfoButton from "@/components/buttons/InfoButton";
import SearchCheckBox from "@/components/search/SearchCheckBox";
import SearchContainer from "@/components/layout/SearchContainer";
import { CheckBoxDataType, DataType } from "@/components/inputs/types";
import {
  CommonCodeResultProps,
  CommonCodeSelect,
} from "@/app/api/service/commonCodeApi";
import Link from "next/link";
import { ResponseBranch, selectALLBranches } from "@/app/api/service/branchApi";
import { useMessageStore } from "@/store/MessageStore";
import { BannerDelete } from "@/app/api/service/bannerApi";

interface StateProps {
  idValue: number | string | null;
  stateValue: CheckBoxDataType[];
  useStateValue: React.Dispatch<React.SetStateAction<CheckBoxDataType[]>>;
  checkedValue?: boolean | undefined;
}

//체크박스 기능(전체 선택시 나머지 체크 해제)
const ChangeSetState = ({
  idValue,
  useStateValue,
  checkedValue,
}: StateProps) => {
  useStateValue((stateValue) =>
    stateValue.map((item) => {
      if (idValue === "ALL") {
        return item.id === "ALL"
          ? { ...item, checked: checkedValue }
          : { ...item, checked: false };
      } else {
        stateValue[0].checked = false;
        return idValue == item.id
          ? { ...item, checked: checkedValue }
          : { ...item };
      }
    })
  );
};

const LawyerList = () => {
  const { actions } = useMessageStore(); //알럿창
  //AG Grid 들어갈 컬럼
  const columnDefs: ColDef[] = [
    {
      field: "no",
      headerName: "No",
      valueGetter: (params) =>
        params.node ? (params.node.rowIndex || 0) + 1 : "",
    },
    {
      field: "name",
      headerName: "성명",
      sortable: false,
      cellRenderer: (params: ValueFormatterParams) => (
        <Link href={`/lawyer/${params.data.id}`} className="text-blue-500">
          {params.value}
        </Link>
      ),
      // cellRenderer: (params: ValueFormatterParams) => {
      //   return (
      //     <>
      //       <Link className={"text-blue-500"} href={"/lawyer/" + params.data.id}>
      //         {params.value}
      //       </Link>
      //     </>
      //   );
      // },
    },
    {
      field: "commonCodeMembershipClassificationParentId",
      headerName: "구성원 구분",
      sortable: false,
      cellRenderer: (params: { value: number }): string => {
        return (
          commonCodeList.find((item) => item.id === params.value)?.name ||
          "없음"
        );
      },
      // filter: true,
      // width: 100,
      // commonCodeList
    },
    {
      field: "commonCodeMembershipClassificationChildId",
      headerName: "직함",
      sortable: false,
      cellRenderer: (params: { value: number }): string => {
        return (
          commonCodeList.find((item) => item.id === params.value)?.name ||
          "없음"
        );
      },
      // filter: true,
      // width: 100,
    },
    {
      field: "judicialTrainingClass",
      headerName: "기수",
      sortable: false,
      cellRenderer: (params: { value: number }): string => {
        return "사 " + params.value;
      },
      // filter: true,
      // width: 100,
    },
    {
      field: "dateOfBirth",
      headerName: "생년월일",
      sortable: false,
      cellRenderer: (params: { value: string | "" }): string => {
        return params.value?.split("T")[0];
      },
      // filter: true,
      // width: 120,
    },
    {
      field: "branchInformation",
      headerName: "소속분사무소",
      sortable: false,
      cellRenderer: (params: { value: number }): string => {
        return (
          branchInformationList.find((item) => item.id === params.value)
            ?.branchName || "없음"
        );
      },
      // filter: true,
      // width: 120,
    },
    // {
    //   field: "incidents",
    //   headerName: "사건수(진행/전체)",
    //   sortable: false,
    //   // filter: true,
    //   // width: 150,
    //   cellRenderer: "99/999",
    // },
    {
      field: "business",
      headerName: "경력구분",
      sortable: false,
      // filter: true,
      cellRenderer: (params: { value: number[] }): string => {
        return params.value
          .map(
            (id) =>
              commonCodeList.find((item) => item.id === id)?.name || "없음"
          )
          .join(", "); // 쉼표로 연결
      },
    },
    {
      field: "email",
      headerName: "이메일",
      // sortable: true,
      // filter: true,
    },
    {
      field: "dateOfJoining",
      headerName: "입사일",
      sortable: false,
      cellRenderer: (params: { value: string }): string => {
        return params.value?.split("T")[0];
      },

      //       .toISOString()
      //       .split("T")[0]
      // filter: true,
      // width: 120,
    },
    {
      field: "useStatus",
      headerName: "공개여부",
      sortable: false,
      // filter: true,
      // width: 120,
      cellRenderer: (params: { value: string }): string => {
        return params.value == "ENABLED" ? "O" : "X";
      },
    },
    // {
    //   field: "orderNumber",
    //   headerName: "순서",
    //   sortable: true,
    //   // filter: true,
    //   width: 100,
    // },
  ];

  const [commonCodeList, setCommonCodeList] = useState<CommonCodeResultProps[]>(
    []
  ); // 공통 코드 값
  const [branchInformationList, setBranchInformationCommonCodeList] = useState<
    ResponseBranch[]
  >([]); // 지사(분사무소) 코드 값
  const [lawyerlist, setLawyerlist] = useState<ResultLawyer[]>([]);
  // const [filterDataList, setFilterDataList] = useState<ResultLawyerOmit[]>([]);
  const [filterDataList, setFilterDataList] = useState<ResultLawyer[]>([]);
  const [pageSize, setPageSize] = useState<number>(50); // 한 페이지에 보여지는 수
  const [currentPage, setCurrentPage] = useState<number>(1); // 현재 페이지값
  const totalCurrentPage = 5; // 총 페이지값

  //검색 체크 박스 공통 으로 추가
  const commonCheckBox = { id: "ALL", text: "전체", checked: true };
  //검색 셀렉트 박스 안에 옵션
  const [checkData, setCheckData] = useState<DataType[]>([]);
  //공개여부
  const [stateData, setStateData] = useState<CheckBoxDataType[]>([]);
  //경럭 구분
  const [careerData, setCareerData] = useState<CheckBoxDataType[]>([]);
  //구성원 구분 1뎁스
  const [
    commonCodeMembershipClassificationParentId,
    setCommonCodeMembershipClassificationParentId,
  ] = useState<CheckBoxDataType[]>([]);
  //구성원 구분 2뎁스 직함(?)
  const [
    commonCodeMembershipClassificationChildId,
    setCommonCodeMembershipClassificationChildId,
  ] = useState<CheckBoxDataType[]>([]);
  //업무분야
  const [businessOne, setBusinessOne] = useState<CheckBoxDataType[]>([]);

  //TODO 아래 주석 처리된 부분은 실제 디비에서 데이터 호출 하는 기능이므로 주석해제하여 작업 필요
  useEffect(() => {
    Promise.all([LawyerSelect(), CommonCodeSelect(), selectALLBranches()]).then(
      ([lawyerResponse, commonCodeResponse, branchInformationResponse]) => {
        const lawyers: ResultLawyer[] = lawyerResponse.data;
        const commonCodeType: CommonCodeResultProps[] = commonCodeResponse.data;
        setCommonCodeList(commonCodeResponse.data);
        setBranchInformationCommonCodeList(branchInformationResponse.data);

        // 전체 변호사 리스트 불러오기
        setLawyerlist(() => lawyers);

        setFilterDataList(lawyers);
        //검색 체크박스 항목들

        setCheckData([
          ...columnDefs
            .map((def) => {
              return {
                id: def.field || "",
                text: def.headerName || "",
              };
            })
            .filter(
              (def) =>
                ![
                  "No",
                  "입사일",
                  "공개여부",
                  "구성원 구분",
                  "직함",
                  "소속분사무소",
                  "경력구분",
                ].includes(def.text)
            ),
          { ...commonCheckBox },
        ]);

        //공개여부
        setStateData([
          { ...commonCheckBox },
          { id: "ENABLED", text: "공개", checked: false, value: "ENABLED" },
          { id: "DISABLED", text: "비공개", checked: false, value: "DISABLED" },
        ]);

        //경럭 구분
        const careerItems = commonCodeType
          .filter((item) => item.groupCode === "CAREER_TYPE_1")
          .map((item) => ({
            id: item.id,
            text: item.name,
            checked: false,
          }));

        setCareerData([{ ...commonCheckBox }, ...careerItems]);

        //구성원 구분 1뎁스
        const commonCodeMembershipClassificationParentId = commonCodeType
          .filter((item) => item.groupCode === "LAWYER_TYPE_1")
          .map((item) => ({
            id: item.id,
            text: item.name,
            checked: false,
          }));

        setCommonCodeMembershipClassificationParentId([
          { ...commonCheckBox },
          ...commonCodeMembershipClassificationParentId,
        ]);

        //구성원 구분 2뎁스
        const commonCodeMembershipClassificationChildId = commonCodeType
          .filter((item) => item.groupCode === "LAWYER_TYPE_2")
          .map((item) => ({
            id: item.id,
            text: item.name,
            checked: false,
          }));

        setCommonCodeMembershipClassificationChildId([
          { ...commonCheckBox },
          ...commonCodeMembershipClassificationChildId,
        ]);

        //업무 분야 1뎁스
        const businessOne = commonCodeType
          .filter((item) => item.groupCode === "BUSINESS_CATEGORY_1")
          .map((item) => ({
            id: item.id,
            text: item.name,
            checked: false,
          }));

        setBusinessOne([{ ...commonCheckBox }, ...businessOne]);
      }
    );
  }, []);

  //검색 및 기타 조건문들
  const filterData = (
    selectValue: string | number | null | undefined,
    searchValue: string | undefined
  ) => {
    if (typeof selectValue === "string") {
      setFilterDataList(() => {
        // 헬퍼: 체크박스 선택 해석
        const parseSelection = (items: CheckBoxDataType[] = []) => {
          const all =
            items?.some((it) => it.id === "ALL" && it.checked) ?? false;
          const ids = (items ?? [])
            .filter((it) => it.id !== "ALL" && it.checked)
            .map((it) => it.id);
          return { all, ids };
        };

        const toKey = (v: unknown) => (v == null ? "" : String(v));
        const includesId = (ids: (string | number | null)[], v: unknown) =>
          ids.map(toKey).includes(toKey(v));

        const toIdArray = (
          values: Array<number | { id: number }> = []
        ): number[] => values.map((v) => (typeof v === "number" ? v : v.id));

        // commonCodeList를 parentId -> Set<childId> 로 변환
        const buildParentChildrenMap = (list: CommonCodeResultProps[]) => {
          const map = new Map<number, Set<number>>();
          for (const parent of list) {
            if (!parent.children?.length) continue;
            const set = new Set<number>();
            for (const ch of parent.children)
              if (typeof ch.id === "number") {
                set.add(ch.id);
              }
            if (typeof parent.id === "number") {
              map.set(parent.id, set);
            }
          }
          return map;
        };

        //업무분야 선택된 부모들의 "자식" 중 하나라도 values에 포함되면 true
        const intersectsAnyUsingCommonCode = (
          selectedParentIds: (number | string | null)[],
          values: Array<number | { id: number }> | undefined,
          commonCodeList: CommonCodeResultProps[] | Map<number, Set<number>>
        ): boolean => {
          if (!Array.isArray(values) || selectedParentIds.length === 0)
            return false;

          // commonCodeList가 배열이면 Map으로 빌드
          const parentToChildren =
            commonCodeList instanceof Map
              ? commonCodeList
              : buildParentChildrenMap(commonCodeList);

          // 선택된 부모들의 모든 자식 id를 모으기
          const expandedChildIds = new Set<number>();
          for (const pid of selectedParentIds) {
            const childSet = parentToChildren.get(pid as number);
            if (!childSet) continue;
            for (const cid of childSet) expandedChildIds.add(cid);
          }

          if (expandedChildIds.size === 0) return false;

          const valueIds = toIdArray(values);
          return valueIds.some((id) => expandedChildIds.has(id));
        };

        // 필요한 경우 프로젝트 필드에 맞게 공개여부 매핑
        const getLawyerStateId = (lawyer: ResultLawyer) => {
          // TODO: 공개여부 필드를 반환하도록 변경하세요. 예: lawyer.state, lawyer.useAt 등
          // 현재는 예시로 trainee를 사용합니다.
          return lawyer.useStatus;
        };

        return lawyerlist.filter((lawyer) => {
          const q = (searchValue ?? "").toLowerCase();

          // 텍스트 검색
          const textMatch =
            selectValue === "ALL"
              ? Object.values(lawyer).some((value) => {
                  if (value == null) return false;
                  if (Array.isArray(value)) {
                    return value.some((v) =>
                      String(v).toLowerCase().includes(q)
                    );
                  }
                  if (typeof value === "object") {
                    return Object.values(value as Record<string, unknown>).some(
                      (v) => String(v).toLowerCase().includes(q)
                    );
                  }
                  return String(value).toLowerCase().includes(q);
                })
              : (() => {
                  const target = lawyer[selectValue as keyof ResultLawyer] as
                    | unknown
                    | unknown[];
                  if (target == null) return false;
                  if (Array.isArray(target)) {
                    return target.some((v) =>
                      String(v).toLowerCase().includes(q)
                    );
                  }
                  return String(target).toLowerCase().includes(q);
                })();

          // 체크박스 선택 해석
          //TODO 업무분야 검색이 안됨 이유는 실제 데이터는 자식 값만 들고 있고 부모 값으러 다시 매칭 시켜줘야함
          const businessOneSel = parseSelection(businessOne);
          const parentSel = parseSelection(
            commonCodeMembershipClassificationParentId
          );
          const childSel = parseSelection(
            commonCodeMembershipClassificationChildId
          );
          const careerSel = parseSelection(careerData);
          const stateSel = parseSelection(stateData);

          // 각 조건 매칭
          //업무분야
          const businessOneMatch =
            businessOneSel.all ||
            businessOneSel.ids.length === 0 ||
            intersectsAnyUsingCommonCode(
              businessOneSel.ids,
              lawyer.business,
              commonCodeList
            );

          //구성원 구분 1depth
          const parentMatch =
            parentSel.all ||
            parentSel.ids.length === 0 ||
            includesId(
              parentSel.ids,
              lawyer.commonCodeMembershipClassificationParentId
            );

          //구성원 구분 2depth (직함)
          const childMatch =
            childSel.all ||
            childSel.ids.length === 0 ||
            includesId(
              childSel.ids,
              lawyer.commonCodeMembershipClassificationChildId
            );

          const careerMatch =
            careerSel.all ||
            careerSel.ids.length === 0 ||
            (Array.isArray(lawyer.careerClassification) &&
              lawyer.careerClassification.some((c) =>
                includesId(careerSel.ids, c)
              ));

          const stateMatch =
            stateSel.all ||
            stateSel.ids.length === 0 ||
            includesId(stateSel.ids, getLawyerStateId(lawyer));

          return (
            textMatch &&
            businessOneMatch &&
            parentMatch &&
            childMatch &&
            careerMatch &&
            stateMatch
          );
        });
      });
    }
  };

  const deleteData = (lawyers: Lawyer[]) => {
    const ids = lawyers.map((lawyer) => lawyer.id);
    // 삭제 확인 후 API 호출
    actions.confirm("삭제 하시겠습니까?", async () => {
      const res = await LawyerDeleteAll(ids); // API 호출
      if (res.code === 200) {
        location.reload(); // 데이터 갱신
      }
    });
  };

  return (
    <>
      <TitleBox title={"구성원 리스트"}>
        <Link href={"/lawyer/insert"}>
          <InfoButton title={"등록하기"} leftIcon={primary_plus} size={"md"} />
        </Link>
      </TitleBox>

      <SearchContainer
        data={checkData}
        searchOnClick={(selectValue, searchValue) => {
          filterData(selectValue, searchValue);
        }}
        resetOnClick={() => location.reload()}>
        <SearchCheckBox
          type={"state"}
          items={stateData}
          name={"state"}
          label={{ title: "공개 여부" }}
          // onChange={({ checked }, index) => {
          //   stateData[index].checked = checked;
          // }}
          onChange={({ id, checked }) => {
            ChangeSetState({
              idValue: id,
              stateValue: stateData,
              useStateValue: setStateData,
              checkedValue: checked,
            });
          }}
        />
        <SearchCheckBox
          type={"state"}
          items={careerData}
          name={"state"}
          label={{ title: "경력 구분" }}
          onChange={({ id, checked }) => {
            ChangeSetState({
              idValue: id,
              stateValue: careerData,
              useStateValue: setCareerData,
              checkedValue: checked,
            });
          }}
        />
        <SearchCheckBox
          type={"state"}
          items={commonCodeMembershipClassificationParentId}
          name={"state"}
          label={{ title: "구성원 구분" }}
          onChange={({ id, checked }) => {
            ChangeSetState({
              idValue: id,
              stateValue: commonCodeMembershipClassificationParentId,
              useStateValue: setCommonCodeMembershipClassificationParentId,
              checkedValue: checked,
            });
          }}
        />
        <SearchCheckBox
          type={"state"}
          items={commonCodeMembershipClassificationChildId}
          name={"state"}
          label={{ title: "직함" }}
          onChange={({ id, checked }) => {
            ChangeSetState({
              idValue: id,
              stateValue: commonCodeMembershipClassificationChildId,
              useStateValue: setCommonCodeMembershipClassificationChildId,
              checkedValue: checked,
            });
          }}
        />
        <SearchCheckBox
          type={"state"}
          items={businessOne}
          name={"state"}
          label={{ title: "1차 분류" }}
          onChange={({ id, checked }) => {
            ChangeSetState({
              idValue: id,
              stateValue: businessOne,
              useStateValue: setBusinessOne,
              checkedValue: checked,
            });
          }}
        />
      </SearchContainer>
      <PageNation
        totalCount={filterDataList.length}
        limit={pageSize}
        currentPage={currentPage}
        totalCurrentPage={totalCurrentPage}
        onPageChange={setCurrentPage}>
        <LawyerGrid<ResultLawyer>
          rowData={filterDataList}
          columnDefs={columnDefs}
          rowSize={pageSize}
          setRowSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalDataSize={filterDataList.length}
          onDelete={deleteData}
        />
      </PageNation>
    </>
  );
};

export default LawyerList;
