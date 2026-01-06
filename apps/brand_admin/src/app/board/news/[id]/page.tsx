"use client";

import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import MediaNewsSaveComponent from "@/app/board/news/components/MediaNewsSaveComponent";
import {
  BoardMediaNewsResponse,
  findOneBoardMediaNews,
} from "@/app/api/service/boardMediaNewsApi";
import LoadingBar from "@/app/components/search/LoadingBar";

export default function MediaNews() {
  const params = useParams();
  const id = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [initData, setInitData] = useState<BoardMediaNewsResponse>(
    {} as BoardMediaNewsResponse
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (id !== "insert") {
          const searchData = await findOneBoardMediaNews(Number(id));

          setInitData(searchData.data || {});
        }
      } catch (error) {
        console.error("데이터 가져오기 실패:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <LoadingBar
        isLoading={isLoading}
        variant={"wave"}
        size={"lg"}
        color={"success"}
        position={"fixed"}
        backdrop={true}
        text={"데이터를 불러오는 중입니다."}
      />
    ); // 로딩 상태 표시
  }

  return <MediaNewsSaveComponent initData={initData} />;
}
