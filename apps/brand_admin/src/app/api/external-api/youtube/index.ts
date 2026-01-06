"use server";

import { apiFetchFactory } from "../../ApiFetchFactory";
import { CHANNEL_TYPE } from "./types";

/**
 * @description Youtube API Config
 */
const ApiYoutubeConfig: {
  baseUrl: string;
  apiKey: string;
  channelId: CHANNEL_TYPE;
  maxResults: number;
} = {
  baseUrl: "https://www.googleapis.com/youtube/v3",
  apiKey: "AIzaSyDs4cZ0bNfExY7e9q0gOA2wYYjJDgb6mak",
  channelId: {
    main: "UCbHzrqwbXHenhamv5UejiTA", // 법무법인
    sub: "UCUFa4ta2bebo07BQyi48-mQ", // 법률라운지
    sub1: "UCUPzg1g9DRgKCCFERnYY2Xg", // 도로왕 김지훈 변호사
    sub2: "UCbyqRcuRQ5PdkW4J39jtpWA", // 로이어랜드
  },
  maxResults: 100,
} as const;

/**
 * @description Youtube Playlist API Path
 */
const getApiYoutubePlayListPath = (type: keyof CHANNEL_TYPE) => {
  return `${ApiYoutubeConfig.baseUrl}/playlists?channelId=${ApiYoutubeConfig.channelId[type]}&key=${ApiYoutubeConfig.apiKey}&maxResults=${ApiYoutubeConfig.maxResults}&part=snippet`;
};

/**
 * @description Youtube Playlist Items API Path
 */
const getApiYoutubePlayListItemsPath = (id: string) => {
  return `${ApiYoutubeConfig.baseUrl}/playlistItems?playlistId=${id}&key=${ApiYoutubeConfig.apiKey}&maxResults=${ApiYoutubeConfig.maxResults}&part=snippet,contentDetails`;
};

/**
 * @description Youtube Channel Info API Path
 */
const getApiYoutubeChannelInfoPath = (type: keyof CHANNEL_TYPE) => {
  return `${ApiYoutubeConfig.baseUrl}/channels?id=${ApiYoutubeConfig.channelId[type]}&key=${ApiYoutubeConfig.apiKey}&part=snippet,statistics`;
};

/**
 * @description Youtube Playlist API
 */
const getApiYoutubePlayListCall = (type: keyof CHANNEL_TYPE) => {
  const YOUTUBE_CHANNEL_URL = getApiYoutubePlayListPath(type);
  const YOUTUBE_CHANNEL_INFO_URL = getApiYoutubeChannelInfoPath(type);

  return Promise.all([
    fetch(YOUTUBE_CHANNEL_URL).then((res) => res.json()),
    fetch(YOUTUBE_CHANNEL_INFO_URL).then((res) => res.json()),
  ]).then(([playlistData, channelData]) => {
    const channelInfo = channelData.items?.[0]?.snippet || {};
    const playlistItems = playlistData.items || [];

    return Promise.all(
      playlistItems.map((item: { id: string; play_item?: object }) => {
        const YOUTUBE_PLAY_LIST_ITEM_URL = getApiYoutubePlayListItemsPath(
          item.id
        );

        return fetch(YOUTUBE_PLAY_LIST_ITEM_URL)
          .then((res) => res.json())
          .then((data) => {
            return {
              ...item,
              play_item: data,
              channel_info: channelInfo, //  추가된 채널 정보
            };
          });
      })
    );
  });
};

const api = apiFetchFactory("/api/youtube");

export const YoutubeApiPullService = async () => {
  const main = await getApiYoutubePlayListCall("main");
  const sub = await getApiYoutubePlayListCall("sub");
  const sub1 = await getApiYoutubePlayListCall("sub1");
  const sub2 = await getApiYoutubePlayListCall("sub2");

  return api.post({
    mainRaw: JSON.stringify(main),
    subRaw: JSON.stringify(sub),
    subRaw1: JSON.stringify(sub1),
    subRaw2: JSON.stringify(sub2),
  });
};
