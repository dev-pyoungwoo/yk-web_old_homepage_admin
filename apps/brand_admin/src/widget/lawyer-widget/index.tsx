import { selectALLBranches } from "@/app/api/service/branchApi";
import { LawyerSelect, ResultLawyer } from "@/app/api/service/lawyerApi";
import LoadingBar from "@/app/components/search/LoadingBar";
import { AdminGrid } from "@/components/grid";
import { CloseableModal } from "@/components/modals/CloseableModal";
import { useEffect, useState } from "react";

type LawyerList = Omit<Partial<ResultLawyer>, "id" | "branchInformation"> & {
  id: number;
  branchInformation: string | undefined;
};

export const LawyerWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [lawyerList, setLawyerList] = useState<LawyerList[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([LawyerSelect(), selectALLBranches()])
      .then(([lawyerResponse, branchInformationResponse]) => {
        const lawyerList = lawyerResponse.data.map((lawyer) => ({
          ...lawyer,
          branchInformation: branchInformationResponse.data.find(
            (branch) => branch.id === lawyer?.branchInformation
          )?.branchName,
        }));
        setLawyerList(lawyerList);
        setIsLoading(false);
      })
      .catch((e) => {
        setIsLoading(false);
        throw e;
      });
  }, []);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>버튼</button>
      <CloseableModal
        width={700}
        titleStyle="text-3xl font-bold"
        title="변호사"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}>
        <AdminGrid
          autoHeight={false}
          rowData={lawyerList}
          autoSizing={true}
          columnDefs={[
            { field: "name", headerName: "이름" },
            { field: "branchInformation", headerName: "분사무소" },
          ]}></AdminGrid>
        <LoadingBar isLoading={isLoading} variant="circle" text="로딩중" />
      </CloseableModal>
    </>
  );
};
