"use client";

import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  BoardQALoungeResponse,
  selectBoardQALounge,
} from "@/app/api/service/QALoungeApi";
import QALoungeSaveComponent from "@/app/board/qa/components/QALoungeSaveComponent";
import LoadingWrapper from "@/components/common/LoadingWrapper";

import { useMessageStore } from "@/store/MessageStore";
import { useRouter } from "next/navigation";

export default function QALoungePage() {
  const params = useParams();
  const id = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [initData, setInitData] = useState<BoardQALoungeResponse>(
    {} as BoardQALoungeResponse
  );

  const router = useRouter();
  const { actions: handleMessage } = useMessageStore();

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (id !== "insert") {
          const searchData = await selectBoardQALounge(Number(id));
          setInitData(searchData.data || {});
        }
      } catch (error) {
        console.error("데이터 가져오기 실패:", error);

        handleMessage.alert("데이터를 불러오는데 실패했습니다.\n 닫기 버튼을 눌러주세요.", () => {
          router.replace("./");
        });

      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <LoadingWrapper isLoading={isLoading}>
      <QALoungeSaveComponent initData={initData} />
    </LoadingWrapper>
  );
}
