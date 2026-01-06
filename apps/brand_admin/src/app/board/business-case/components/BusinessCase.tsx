import { LabelFieldBox, TextGroup } from "@/components/box";
import ImageUploaderBox, {
  getDisplayImageUrl,
} from "@/components/box/ImageUploaderBox";
import { Input, TextArea } from "@/components/inputs";
import { useBusinessCase } from "../hooks/businessCaseHook";
import { ChangeEvent } from "react";
import Divider from "@/components/Divider";

const BusinessCase = ({
  businessCase,
  handleChange,
  fileInputRef,
  setBusinessCase,
}: ReturnType<typeof useBusinessCase>) => {
  const {
    lawyerSearchReasonSectionSubContent,
    caseIssueSectionSubContent,
    supportContentContent,
    caseResultInfo,
    caseResultMeaningSectionContent,
    caseResultSectionImageUrl,
    caseResultSectionImage,
  } = businessCase;

  return (
    <div>
      <TextGroup>
        <LabelFieldBox title="변호사를 찾게 된 경우 내용">
          <TextArea
            value={lawyerSearchReasonSectionSubContent?.[0] || ""}
            onChange={(e) => {
              handleChange("lawyerSearchReasonSectionSubContent", [
                e.target.value || "",
              ]);
            }}
          />
        </LabelFieldBox>

        <LabelFieldBox title="사건의 특징">
          <TextArea
            value={caseIssueSectionSubContent?.[0] || ""}
            onChange={(e) => {
              handleChange("caseIssueSectionSubContent", [
                e.target.value || "",
              ]);
            }}
          />
        </LabelFieldBox>

        <LabelFieldBox title="조력 내용">
          <TextArea
            value={supportContentContent}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
              handleChange("supportContentContent", e.target.value)
            }
          />
        </LabelFieldBox>

        <LabelFieldBox title="사건결과">
          <Input
            value={caseResultInfo?.[0] || ""}
            onChange={(e: ChangeEvent<HTMLInputElement>) => {
              handleChange("caseResultInfo", [
                e.target.value,
                caseResultInfo?.[1] || "",
              ]);
            }}
          />
          <Divider />
          <TextArea
            value={caseResultInfo?.[1] || ""}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
              handleChange("caseResultInfo", [
                caseResultInfo?.[0] || "",
                e.target.value,
              ])
            }
          />
        </LabelFieldBox>

        <LabelFieldBox title="사건결과 의의">
          <TextArea
            value={caseResultMeaningSectionContent}
            onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
              handleChange("caseResultMeaningSectionContent", e.target.value)
            }
          />
        </LabelFieldBox>

        <LabelFieldBox title="사건결과 이미지">
          <ImageUploaderBox
            imageSrc={getDisplayImageUrl(caseResultSectionImageUrl || "")}
            fileInputRef={fileInputRef}
            onImageChange={(image, imageSrc) => {
              setBusinessCase({
                ...businessCase,
                caseResultSectionImageUrl: imageSrc,
                caseResultSectionImage: {
                  id: caseResultSectionImage?.id,
                  files: [image],
                },
              });
            }}
          />
        </LabelFieldBox>
      </TextGroup>
    </div>
  );
};

export default BusinessCase;
