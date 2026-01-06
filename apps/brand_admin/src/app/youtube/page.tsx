"use client";

import PrimaryButton from "@/components/buttons/PrimaryButton";
import { YoutubeApiPullService } from "../api/external-api/youtube";

const clientApiUrl = process.env.API_BASE_URL_V1 ?? "";
const apiConfig = {
  "dev-api.yklawfirm.co.kr": "개발 서버",
  "stage-api.yklawfirm.co.kr": "스테이지 서버",
  "api.yklawfirm.co.kr": "운영 서버",
  "localhost": "로컬 서버",
  "127.0.0.1": "로컬 서버",
};

const getApiCallLocationMessage = () => {
  let findKey = "";
  for (const key in apiConfig) {
    if (clientApiUrl.includes(key)) {
      findKey = key;
    }
  }

  return findKey
    ? apiConfig[findKey as keyof typeof apiConfig]
    : "알수 없는 서버";
};
const apiCallLocationMessage = getApiCallLocationMessage();

const YoutubePage = () => {
  return (
    <div>
      <PrimaryButton
        title="Youtube 플레이리스트 가져오기"
        onClick={() => {
          const isConfirm = confirm(
            `${apiCallLocationMessage}에서 유튜브 플레이리스트를 가져오시겠습니까?`
          );
          if (!isConfirm) return;
          YoutubeApiPullService().then(() => {
            alert("유튜브 플레이리스트를 가져오는데 성공했습니다.");
          });
        }}
      />
    </div>
  );
};

export default YoutubePage;
