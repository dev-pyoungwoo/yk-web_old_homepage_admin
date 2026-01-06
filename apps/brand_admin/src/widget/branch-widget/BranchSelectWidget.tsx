import { DataType, Select } from "@/components/inputs";
import { useEffect, useState } from "react";
import { BranchOptionsWithoutAll } from "@/app/api/service/branchApi";

export const useBranchSelectWidgetHook = (
  branchId?: number | undefined,
  isVisible: boolean = true,
  type: "select" | "all" = "all"
) => {
  const [branches, setBranches] = useState<DataType[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<number | undefined>(
    branchId
  );

  useEffect(() => {
    const fetchBranches = async () => {
      const branches = await BranchOptionsWithoutAll();
      if (type === "select") {
        setBranches([{ id: "", text: "선택" }, ...branches]);
      } else {
        setBranches([{ id: null, text: "전체" }, ...branches]);
      }

      if (branchId) {
        const center = branches.find((center) => center.id === branchId);
        if (center) {
          setSelectedBranch(center.id);
        }
      }
    };
    if (isVisible) fetchBranches();
  }, [branchId, isVisible]);

  return {
    branches: branches,
    selectedBranch: selectedBranch,
    setSelectedBranch: setSelectedBranch,
  };
};

const BranchSelectWidget = ({
  branches,
  selectedBranch,
  setSelectedBranch,
  disable = false,
}: {
  branches: DataType[];
  selectedBranch: number | undefined;
  setSelectedBranch: (branchId: number | undefined) => void;
  disable?: boolean;
}) => {
  return (
    <Select
      items={branches}
      mode="group"
      size="md"
      className="w-full"
      value={selectedBranch?.toString() || ""}
      disabled={disable}
      onChange={(e) => {
        if (e.target.value === "") {
          setSelectedBranch(undefined);
        } else {
          setSelectedBranch(Number(e.target.value));
        }
      }}
    />
  );
};

export default BranchSelectWidget;
