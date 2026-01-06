/**
 * @description 유튜브 채널 타입 정의
 */
export type CHANNEL_TYPE = {
  main: string;
  sub: string;
  sub1: string;
  sub2: string;
};

/**
 * @description 유튜브 플레이리스트 타입
 * @property {string} kind - API 응답 타입
 * @property {string} etag - 리소스 버전 식별자
 * @property {string} id - 플레이리스트 ID
 * @property {PlaylistSnippet} snippet - 플레이리스트 상세 정보
 * @property {YouTubePlaylistItemsResponse} play_item - 플레이리스트 아이템 응답 데이터
 */
export type YouTubePlaylist = {
  kind: "youtube#playlist";
  etag: string;
  id: string;
  snippet: PlaylistSnippet;
  play_item: YouTubePlaylistItemsResponse;
};

/**
 * @description 유튜브 플레이리스트 아이템 응답 타입
 * @property {string} kind - API 응답 타입
 * @property {string} etag - 리소스 버전 식별자
 * @property {string} [nextPageToken] - 다음 페이지 토큰
 * @property {string} [prevPageToken] - 이전 페이지 토큰
 * @property {Object} pageInfo - 페이지 정보
 * @property {number} pageInfo.totalResults - 전체 결과 수
 * @property {number} pageInfo.resultsPerPage - 페이지당 결과 수
 * @property {YouTubePlaylistItem[]} items - 플레이리스트 아이템 목록
 */
export type YouTubePlaylistItemsResponse = {
  kind: "youtube#playlistItemListResponse";
  etag: string;
  nextPageToken?: string;
  prevPageToken?: string;
  pageInfo: {
    totalResults: number;
    resultsPerPage: number;
  };
  items: YouTubePlaylistItem[];
};

/**
 * @description 유튜브 플레이리스트 아이템 타입
 * @property {string} kind - API 응답 타입
 * @property {string} etag - 리소스 버전 식별자
 * @property {string} id - 플레이리스트 아이템 ID
 * @property {PlaylistItemSnippet} snippet - 플레이리스트 아이템 상세 정보
 */
export type YouTubePlaylistItem = {
  kind: "youtube#playlistItem";
  etag: string;
  id: string;
  snippet: PlaylistItemSnippet;
};

/**
 * @description 기본 스니펫 타입
 * @property {string} publishedAt - 게시일
 * @property {string} channelId - 채널 ID
 * @property {string} title - 제목
 * @property {string} description - 설명
 * @property {Thumbnails} thumbnails - 썸네일 정보
 * @property {string} channelTitle - 채널 제목
 */
export type BaseSnippet = {
  publishedAt: string;
  channelId: string;
  title: string;
  description: string;
  thumbnails: Thumbnails;
  channelTitle: string;
};

/**
 * @description 플레이리스트 스니펫 타입
 * @property {Object} localized - 지역화된 정보
 * @property {string} localized.title - 지역화된 제목
 * @property {string} localized.description - 지역화된 설명
 */
export type PlaylistSnippet = BaseSnippet & {
  localized: {
    title: string;
    description: string;
  };
};

/**
 * @description 플레이리스트 아이템 스니펫 타입
 * @property {string} playlistId - 플레이리스트 ID
 * @property {number} position - 재생 목록 내 위치
 * @property {Object} resourceId - 리소스 정보
 * @property {string} resourceId.kind - 리소스 타입
 * @property {string} resourceId.videoId - 비디오 ID
 * @property {string} [videoOwnerChannelTitle] - 비디오 소유자 채널 제목
 * @property {string} [videoOwnerChannelId] - 비디오 소유자 채널 ID
 */
export type PlaylistItemSnippet = BaseSnippet & {
  playlistId: string;
  position: number;
  resourceId: {
    kind: "youtube#video";
    videoId: string;
  };
  videoOwnerChannelTitle?: string;
  videoOwnerChannelId?: string;
};

/**
 * @description 썸네일 타입
 * @property {string} url - 썸네일 URL
 * @property {number} [width] - 썸네일 너비
 * @property {number} [height] - 썸네일 높이
 */
export type Thumbnail = {
  url: string;
  width?: number;
  height?: number;
};

/**
 * @description 여러 해상도의 썸네일 묶음 타입
 * @property {Thumbnail} [default] - 기본 해상도 썸네일
 * @property {Thumbnail} [medium] - 중간 해상도 썸네일
 * @property {Thumbnail} [high] - 고해상도 썸네일
 * @property {Thumbnail} [standard] - 표준 해상도 썸네일
 * @property {Thumbnail} [maxres] - 최대 해상도 썸네일
 */
export type Thumbnails = {
  default?: Thumbnail;
  medium?: Thumbnail;
  high?: Thumbnail;
  standard?: Thumbnail;
  maxres?: Thumbnail;
};
