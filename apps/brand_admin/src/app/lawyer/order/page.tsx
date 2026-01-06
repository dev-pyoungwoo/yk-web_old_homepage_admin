"use client";

import {
  LawyerSelectGroupByCenter,
  ResultLawyer,
} from "@/app/api/service/lawyerApi";
import { ColDef, ValueFormatterParams } from "ag-grid-community";
import * as React from "react";
import { useEffect, useState } from "react";
import {
  CommonCodeResultProps,
  CommonCodeSelect,
} from "@/app/api/service/commonCodeApi";
import { ResultLawyerOmit } from "@/app/lawyer/types";
import LawyerOrderGrid from "@/components/grid/LawyerOrderGrid";
import { PrimaryButton } from "@/components/buttons";
import { useMessageStore } from "@/store/MessageStore";

const getSortPriority = (oddNumber?: number) => {
  switch (oddNumber) {
    // 1.기수별, 2.동일기수면 생년월일별, 3.같은 생년월일이면 가나다순
    case 4:
      return 0; // "대표변호사"
    case 5:
      return 1; // "고문변호사"
    case 38:
      return 2; // "파트너변호사"
    case 774:
      return 3; // "변호사"
    case 777:
      return 4; // "수습변호사"

    // 이름 순 정렬
    case 729:
      return 5; // "고문"
    case 730:
      return 6; // "전문위원"
    case 731:
      return 7; // "자문위원"

    default:
      return 8;
  }
};

function getCustomLawyerOrder(user: {
  judicialTrainingClass?: number;
  barExamClass?: number;
}): number {
  const { judicialTrainingClass, barExamClass } = user;

  // 1. 사법연수원 1~40 → 그대로
  if (
    typeof judicialTrainingClass === "number" &&
    judicialTrainingClass >= 1 &&
    judicialTrainingClass <= 40
  ) {
    return judicialTrainingClass;
  }

  // 2. 변호사시험 1~12 → 41,43,45... (홀수)
  if (
    typeof barExamClass === "number" &&
    barExamClass >= 1 &&
    barExamClass <= 12
  ) {
    return 40 + (barExamClass * 2 - 1); // 41,43,45,...
  }

  // 3. 사법연수원 41~51 → 42,44,46... (짝수)
  if (
    typeof judicialTrainingClass === "number" &&
    judicialTrainingClass >= 41 &&
    judicialTrainingClass <= 51
  ) {
    return 40 + (judicialTrainingClass - 40) * 2; // 42,44,46,...
  }

  // 4. barExamClass > 12 → 계속 뒤에 정렬
  if (typeof barExamClass === "number" && barExamClass > 12) {
    return 1000 + barExamClass;
  }

  // 5. judicialTrainingClass > 51 → 뒤로
  if (typeof judicialTrainingClass === "number" && judicialTrainingClass > 51) {
    return 2000 + judicialTrainingClass;
  }

  // 6. 값이 없으면 맨 뒤로
  return Infinity;
}

const sortUsers = (
  users: {
    commonCodeMembershipClassificationChildId?: number;
    name: string;
    dateOfBirth?: Date | string;
    judicialTrainingClass?: number;
    barExamClass?: number;
  }[]
) => {
  const firstKey = "commonCodeMembershipClassificationChildId";

  const getDate = (date?: Date | string) =>
    typeof date === "string"
      ? new Date(date).getTime()
      : (date?.getTime() ?? Infinity);

  return users.sort((a, b) => {
    const aRank = getSortPriority(a[firstKey]);
    const bRank = getSortPriority(b[firstKey]);

    // 1. Rank가 다르면 우선순위 정렬
    if (aRank !== bRank) return aRank - bRank;

    // 2. Rank 0~4: 기수 → 생년월일 → 이름순
    if (aRank >= 0 && aRank <= 4) {
      const aOrder = getCustomLawyerOrder(a);
      const bOrder = getCustomLawyerOrder(b);
      if (aOrder !== bOrder) return aOrder - bOrder;

      const aDate = getDate(a.dateOfBirth);
      const bDate = getDate(b.dateOfBirth);
      if (aDate !== bDate) return aDate - bDate;

      return a.name.localeCompare(b.name, "ko");
    }

    // 3. Rank 5~8: 이름순만 정렬
    return a.name.localeCompare(b.name, "ko");
  }) as ResultLawyer[];
};

const columnDefs: ColDef[] = [
  {
    field: "no",
    headerName: "No",
    rowDrag: true,
  },
  {
    field: "name",
    headerName: "성명",
    sortable: false,
    cellRenderer: (params: ValueFormatterParams) => (
      <a href={`/lawyer/${params.data.id}`} className="text-blue-500 underline">
        {params.value}
      </a>
    ),
  },
  {
    field: "commonCodeMembershipClassificationChildId",
    headerName: "구성원 구분",
    sortable: true,
  },
  {
    field: "judicialTrainingClass",
    headerName: "사법연수원 기수",
    sortable: true,
    // filter: true,
    // width: 100,
    valueFormatter: ({ value }) => (value ? value : ""),
  },
  {
    field: "barExamClass",
    headerName: "변호사 시험 기수",
    sortable: true,
    // filter: true,
    // width: 100,
    valueFormatter: ({ value }) => (value ? value : ""),
  },
  {
    field: "dateOfBirth",
    headerName: "생년월일",
    sortable: true,
    // filter: true,
    // width: 100,
    valueFormatter: ({ value }) => {
      if (!value) return "";
      const date = new Date(value);

      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const day = date.getDate().toString().padStart(2, "0");

      return `${year}-${month}-${day}`;
    },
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
];

const LawyerOrderList = () => {
  const { actions } = useMessageStore();
  const [centerId, setCenterId] = useState<number>(0);
  const [defaultConstData, setDefaultConstData] = useState<{
    origin: ResultLawyer[];
    commonCode: CommonCodeResultProps[];
    sortingData: ResultLawyer[];
  }>({ origin: [], commonCode: [], sortingData: [] });
  const [type, setType] = useState<"sort" | "sortReset" | "default">("default");
  const [filterDataList, setFilterDataList] = useState<ResultLawyerOmit[]>([]);

  //TODO 아래 주석 처리된 부분은 실제 디비에서 데이터 호출 하는 기능이므로 주석해제하여 작업 필요
  useEffect(() => {
    //eslint
    if (centerId > 0) {
      Promise.all([
        LawyerSelectGroupByCenter(centerId),
        CommonCodeSelect(),
      ]).then(([lawyerGroupByCenterResponse, commonCodeResponse]) => {
        const lawyers = lawyerGroupByCenterResponse.data as ResultLawyer[];
        const lawyerTypeItems =
          commonCodeResponse.data as CommonCodeResultProps[];

        setDefaultConstData({
          origin: lawyers,
          commonCode: lawyerTypeItems,
          sortingData: sortUsers(JSON.parse(JSON.stringify(lawyers))),
        });
      });
    }
  }, [centerId]);

  useEffect(() => {
    if (!defaultConstData?.origin) return;

    const { origin, commonCode, sortingData } = defaultConstData;
    const target = type === "sort" ? sortingData : origin;

    const viewTypeConvertLawyers = target.map((lawyer, index) => ({
      ...lawyer,
      no: index + 1,
      commonCodeMembershipClassificationParentId:
        commonCode.find(
          (item) =>
            item.id === lawyer.commonCodeMembershipClassificationParentId
        )?.name || "없음",

      commonCodeMembershipClassificationChildId:
        commonCode.find(
          (item) => item.id === lawyer.commonCodeMembershipClassificationChildId
        )?.name || "없음",

      business: (lawyer.business || []).map((id) => {
        return commonCode.find((item) => item.id === id)?.name || "없음";
      }),
    }));

    setFilterDataList(viewTypeConvertLawyers);
  }, [defaultConstData, type]);

  return (
    <>
      <div className={`flex flex-col gap-5`}>
        <div className={`flex justify-end`}>
          <PrimaryButton
            title={"정렬 초기화"}
            onClick={() => {
              actions.confirm("정렬 초기화 하시겠습니까?", () => {
                setType((prev) => (prev === "sort" ? "sortReset" : "sort"));
              });
            }}
          />
        </div>
        <LawyerOrderGrid<ResultLawyerOmit>
          rowData={filterDataList}
          columnDefs={columnDefs}
          totalDataSize={filterDataList.length}
          centerId={centerId}
          setCenterId={setCenterId}
        />
      </div>
    </>
  );
};

export default LawyerOrderList;
