"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Issue, PageDoc, ZPage } from "@/app/meta-scripts/type";
import { useOgImage } from "@/app/meta-scripts/hooks/useOgImage";
import { useMetaDoc } from "@/app/meta-scripts/hooks/useMetaDoc";
import { analyze } from "@/app/meta-scripts/hooks/useMetaValidation";
import { Bug, Save } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TagStringList } from "@/app/meta-scripts/components/TagStringList";
import { IssuesPanel } from "@/app/meta-scripts/components/IssuesPanel";
import TitleBox from "../../../components/box/TitleBox";
import CenterSelectWidget, {
  useCenterSelectWidgetHook,
} from "@/widget/center-widget/CenterSelectWidget";
import { InfoButton, PrimaryButton } from "@/components/buttons";
import {
  centerTagsUpdate,
  findCenterTagsById,
} from "@/app/api/service/centerInformationApi";
import LoadingWrapper from "@/components/common/LoadingWrapper";
import { useMessageStore } from "@/store/MessageStore";

// 값이 없는 경우 생성되는 default 객체
const defaultDoc: PageDoc = {
  head: [],
  body: [],
};

export default function MetaTagManager() {
  const actions = useMessageStore((state) => state.actions);
  const { doc, setHead, setBody, toPayload } = useMetaDoc(defaultDoc);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const ogImageUrl = useOgImage(doc);
  const centerWidget = useCenterSelectWidgetHook(52, true, "select");
  const [snapshot, setSnapshot] = useState<PageDoc>(defaultDoc);

  // 현재 변경 여부
  const isDirty = useMemo(
    () => JSON.stringify(doc) !== JSON.stringify(snapshot),
    [doc, snapshot]
  );

  const isHeadDirty = useMemo(
    () => JSON.stringify(doc.head) !== JSON.stringify(snapshot.head),
    [doc.head, snapshot.head]
  );

  const isBodyDirty = useMemo(
    () => JSON.stringify(doc.body) !== JSON.stringify(snapshot.body),
    [doc.body, snapshot.body]
  );

  const runValidate = () => setIssues(analyze(doc));
  const handleSave = async () => {
    if (!centerWidget.selectedCenter) actions.alert("센터를 선택해주세요");

    try {
      actions.confirm("저장 하시겠습니까?", async () => {
        const payload = toPayload();

        if (payload && centerWidget.selectedCenter) {
          await centerTagsUpdate(centerWidget.selectedCenter, payload);
          actions.alert("저장 되었습니다.");
          setSnapshot(payload);
        }
      });
    } catch {
      setIssues([{ level: "error", message: "유효성 오류" }]);
    }
  };

  useEffect(() => {
    const center = centerWidget.selectedCenter;

    const fetchData = async (id: number) => {
      try {
        setIsLoading(true);
        const res = await findCenterTagsById(id);
        if (res) {
          const parsed = JSON.parse(res);
          const result = ZPage.safeParse(parsed);
          return result.success ? result.data : defaultDoc;
        }
        return defaultDoc;
      } catch {
        return defaultDoc;
      } finally {
        setIsLoading(false);
      }
    };

    if (center && centerWidget.selectedCenter) {
      fetchData(centerWidget.selectedCenter).then((data) => {
        if (data) {
          setHead(data.head);
          setBody(data.body);
          setSnapshot(data);
        }
      });
    } else {
      setHead(defaultDoc.head);
      setBody(defaultDoc.body);
    }
  }, [centerWidget.selectedCenter]);

  return (
    <LoadingWrapper isLoading={isLoading}>
      <div className="flex flex-col gap-[2rem]">
        {/* 상단 타이틀 및 등록버튼 */}
        <TitleBox title={"SEO 관리"}>
          <div className="flex gap-2 ml-auto">
            <CenterSelectWidget
              // disable={true} // TODO 운영 반영 시 DISABLE 처리 필요
              {...centerWidget}
            />
            <InfoButton
              className={`w-[23rem]`}
              variant={isDirty ? "danger" : "primary"}
              title={"점검 하기"}
              onClick={runValidate}>
              <Bug className="w-8 h-8" />
            </InfoButton>
            <PrimaryButton
              className={`w-[23rem] `}
              title={`저장 하기`}
              disabled={!isDirty}
              onClick={handleSave}>
              <Save className="w-8 h-8" />
            </PrimaryButton>
          </div>
        </TitleBox>
        <div className="mb-4 flex items-center justify-between"></div>

        {centerWidget.selectedCenter && (
          <Tabs defaultValue="head" className="w-full text-body1-regular ">
            <TabsList className="mb-4 bg-gray-700 text-white">
              <TabsTrigger value="head">
                HEAD{isHeadDirty ? " *" : ""}
              </TabsTrigger>
              <TabsTrigger value="body">
                BODY{isBodyDirty ? " *" : ""}
              </TabsTrigger>
              <TabsTrigger value="seo">
                SEO 체크{issues.length ? ` (${issues.length})` : ""}
              </TabsTrigger>
              {ogImageUrl && (
                <TabsTrigger value="og-preview">OG 이미지 미리보기</TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="head">
              <TagStringList
                value={doc.head}
                onChange={setHead}
                title={"HEAD 태그 관리"}
              />
            </TabsContent>
            <TabsContent value="body">
              <TagStringList
                value={doc.body}
                onChange={setBody}
                title={"BODY 태그 관리"}
              />
            </TabsContent>
            <TabsContent value="seo">
              <IssuesPanel issues={issues} />
            </TabsContent>
            {ogImageUrl && (
              <TabsContent value="og-preview">
                <div className="space-y-3">
                  <div className="text-gray-600">og:image 미리보기</div>
                  <div className="p-[2rem] bg-gray-100 w-fit rounded-2xl">
                    <img
                      src={ogImageUrl}
                      alt="Open Graph Preview"
                      className="max-h-[40rem] w-auto border rounded-2xl"
                    />
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>
        )}
      </div>
    </LoadingWrapper>
  );
}
