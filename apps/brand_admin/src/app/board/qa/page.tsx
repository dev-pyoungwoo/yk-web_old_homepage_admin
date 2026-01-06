"use client";

// import { SaveContainerBox } from "@/components/box";
// import DefaultBoardComponent, {
//   useDefaultBoardComponentHook,
// } from "../components/DefaultBoardComponent";
// import QALounge from "./components/QALounge";
// import { useQAHook } from "./hooks/useQAHook";

// const QAPage = () => {
//   const defaultBoardComponentHook = useDefaultBoardComponentHook();
//   const qaHook = useQAHook();
//   return (
//     <SaveContainerBox
//       title="Q&A 문의"
//       validation={() => {
//         return true;
//       }}
//       onSave={async () => {}}>
//       <DefaultBoardComponent {...defaultBoardComponentHook} />
//       <br />
//       <br />
//       <br />
//       <QALounge {...qaHook} />
//     </SaveContainerBox>
//   );
// };

// export default QAPage;


import react, { useEffect, useState } from 'react';
import { CommonCodeFindByGroupCode } from "@/app/api/service/commonCodeApi";
import QALoungeSelect from "@/app/board/qa/components/QALoungeSelect";
import LoadingWrapper from "@/components/common/LoadingWrapper"; // 로딩 컴포넌트가 있다고 가정

export default function QALoungePage() {
  const [initCheckboxOptions, setInitCheckboxOptions] = useState({});
  const [qaLoungeCategory, setQaLoungeCategory] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
      const fetchData = async () => {
        try {
          const commonCodeData = await CommonCodeFindByGroupCode([
            "USE_STATUS",
            "BUSINESS_CATEGORY_1",
          ]);
  
          const checkboxOptions = { USE_STATUS: commonCodeData.data?.USE_STATUS };
          const categoryOptions = {
            BUSINESS_CATEGORY_1: commonCodeData.data?.BUSINESS_CATEGORY_1,
          };
  
          setInitCheckboxOptions(checkboxOptions || {});
          setQaLoungeCategory(categoryOptions || {});
        } catch (error) {
          console.error("데이터 가져오기 실패:", error);
        } finally {
          setIsLoading(false);
        }
      };
  
      fetchData();
    }, []);



  return(
    <LoadingWrapper isLoading={isLoading}>
      <QALoungeSelect
        initOptions={initCheckboxOptions}
        qaCategoryOptions={qaLoungeCategory}
      />
    </LoadingWrapper>
  );
}