import { CenterOptionsWithoutAll } from "@/app/api/service/centerInformationApi";
import { DataType, Select } from "@/components/inputs";
import { useEffect, useState } from "react";

export const useCenterSelectWidgetHook = (
  centerSeq: number | undefined,
  isVisible: boolean = true,
  type: "select" | "all" = "all"
) => {
  const [centers, setCenters] = useState<DataType[]>([]);
  const [selectedCenter, setSelectedCenter] = useState<number | undefined>(
    centerSeq
  );

  useEffect(() => {
    const fetchCenters = async () => {
      const centers = await CenterOptionsWithoutAll();
      if (type === "select") {
        setCenters([{ id: "", text: "선택" }, ...centers]);
      } else {
        setCenters([{ id: null, text: "전체" }, ...centers]);
      }

      if (centerSeq) {
        const center = centers.find((center) => center.id === centerSeq);
        if (center) {
          setSelectedCenter(center.id);
        }
      }
    };
    if (isVisible) fetchCenters();
  }, [centerSeq, isVisible]);

  return { centers, selectedCenter, setSelectedCenter };
};

const CenterSelectWidget = ({
  centers,
  selectedCenter,
  setSelectedCenter,
  disable = false,
}: {
  centers: DataType[];
  selectedCenter: number | undefined;
  setSelectedCenter: (center: number | undefined) => void;
  disable?: boolean;
}) => {
  return (
    <Select
      items={centers}
      mode="group"
      size="md"
      className="w-full"
      value={selectedCenter?.toString() || ""}
      disabled={disable}
      onChange={(e) => {
        if (e.target.value === "") {
          setSelectedCenter(undefined);
        } else {
          setSelectedCenter(Number(e.target.value));
        }
      }}
    />
  );
};

export default CenterSelectWidget;
