import { ClientReviewType } from "@/app/api/service/board/type";
import { LabelFieldBox, TextGroup } from "@/components/box";
import { Radio } from "@/components/inputs";
import MultiInputBox from "@/components/inputs/MultiInputBox";
import { useClientReviewHook } from "../hooks/clientReviewHook";

const options = ClientReviewType.options;

const clientReviewTypeOptions = options.map((item) => ({
  id: item,
  text: item,
  value: item,
}));

const ClientReview = ({
  clientReview,
  setClientReview,
}: ReturnType<typeof useClientReviewHook>) => {
  return (
    <section>
      <TextGroup>
        <LabelFieldBox title="후기 유형">
          <Radio
            items={clientReviewTypeOptions}
            name="clientReviewType"
            value={clientReview.clientReviewType?.toString() || ""}
            onChange={(value) =>
              setClientReview({
                ...clientReview,
                clientReviewType:
                  value?.toString() as (typeof ClientReviewType.options)[number],
              })
            }
          />
        </LabelFieldBox>

        <LabelFieldBox title="법무사 검색 이유">
          <MultiInputBox
            items={clientReview.lawyerSearchReasonSectionSubContent || []}
            onItemsChange={(items) =>
              setClientReview({
                ...clientReview,
                lawyerSearchReasonSectionSubContent: items,
              })
            }
          />
        </LabelFieldBox>

        <LabelFieldBox title="사건결과">
          <MultiInputBox
            items={clientReview.caseResultSectionContent || []}
            onItemsChange={(items) =>
              setClientReview({
                ...clientReview,
                caseResultSectionContent: items,
              })
            }
          />
        </LabelFieldBox>
        <LabelFieldBox title="조력 내용">
          <MultiInputBox
            items={clientReview.supportContentSubContent || []}
            onItemsChange={(items) =>
              setClientReview({
                ...clientReview,
                supportContentSubContent: items,
              })
            }
          />
        </LabelFieldBox>
      </TextGroup>
    </section>
  );
};

export default ClientReview;
