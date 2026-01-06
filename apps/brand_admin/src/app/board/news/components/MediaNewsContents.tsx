"use client";

import { LabelFieldBox, TextGroup } from "@/components/box";
import { Input } from "@/components/ui/input";
import TiptapEditor from "@/components/editor/TiptapEditor";
import * as React from "react";
import Calendar from "@/components/datepicker/Calendar";
import { formatDateOnly } from "@/lib";
import { useMediaNews } from "@/app/board/news/hooks/mediaNewsHook";

const MediaNewsContents = ({
  news,
  handleChange,
}: ReturnType<typeof useMediaNews>) => {
  const { reporterInfo, headlineSummary, originalUrl, publishedDate } = news;

  // 언론보도 등록일 변환
  const date = publishedDate
    ? new Date(publishedDate.replace(/\./g, "-"))
    : null; // or new Date() or undefined

  return (
    <>
      <div>
        <TextGroup>
          <LabelFieldBox title="기자 및 이메일">
            <Input
              value={reporterInfo}
              onChange={(e) => handleChange("reporterInfo", e.target.value)}
            />
          </LabelFieldBox>

          <LabelFieldBox title="언론보도 전문보기 URL" required>
            <Input
              value={originalUrl}
              onChange={(e) => handleChange("originalUrl", e.target.value)}
            />
          </LabelFieldBox>

          <LabelFieldBox title="언론보도 등록일" required>
            <Calendar
              setDate={date || undefined}
              isTimePickerEnabled={false}
              onChange={(date: Date | null) => {
                handleChange("publishedDate", date ? formatDateOnly(date) : "");
                return date;
              }}
            />
          </LabelFieldBox>

          <LabelFieldBox title="언론보도 요약" required>
            <TiptapEditor
              height={800}
              defaultValue={headlineSummary}
              onChange={(html) => handleChange("headlineSummary", html)}
            />
          </LabelFieldBox>
        </TextGroup>
      </div>
    </>
  );
};

export default MediaNewsContents;
