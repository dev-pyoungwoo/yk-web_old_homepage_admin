import { LegalInfoContent } from "@/app/api/service/boardLegalInfoApi";

export function flattenLegalInfoContent(data: LegalInfoContent[]) {
  const result: { key: string; content: string }[] = [];

  // contents 배열 순회
  data?.forEach((content, mainIndex) => {
    const mainIdx = mainIndex + 1;

    // contentTitle
    if (content.contentTitle) {
      result.push({
        key: `CONTENT_TITLE${mainIdx}`,
        content: content.contentTitle,
      });
    }

    // contentSub 배열 순회
    content.contentSub?.forEach((subContent, subIndex) => {
      const subIdx = subIndex + 1;

      // 서브 제목
      if (subContent.title) {
        result.push({
          key: `CONTENT_SUB${mainIdx}_TITLE${subIdx}`,
          content: subContent.title,
        });
      }

      // 서브 콘텐츠
      if (subContent.content) {
        result.push({
          key: `CONTENT_SUB${mainIdx}_CONTENT${subIdx}`,
          content: subContent.content,
        });
      }
    });
  });

  return result;
}

/**
 * 법률 정보 콘텐츠 변환 함수
 * @param contents
 */
export function parseLegalInfoContents(
  contents: Record<string, string>
): LegalInfoContent[] {
  const result: LegalInfoContent[] = [];

  // contentTitle들을 먼저 추출하여 메인 콘텐츠 개수 파악
  const contentTitles: Record<string, string> = {};
  const contentSubs: Record<string, { title?: string; content?: string }> = {};

  Object.keys(contents).forEach((key) => {
    const value = contents[key];

    // contentTitle 패턴 매칭
    const titleMatch = key.match(/^contentTitle(\d+)$/);
    if (titleMatch) {
      const mainIndex = titleMatch[1];
      contentTitles[mainIndex] = value;
      return;
    }

    // contentSub 패턴 매칭
    const subMatch = key.match(/^contentSub(\d+)(Title|Content)(\d+)$/);
    if (subMatch) {
      const [, mainIndex, type, subIndex] = subMatch;
      const subKey = `${mainIndex}-${subIndex}`;

      if (!contentSubs[subKey]) {
        contentSubs[subKey] = {};
      }

      if (type === "Title") {
        contentSubs[subKey].title = value;
      } else if (type === "Content") {
        contentSubs[subKey].content = value;
      }
    }
  });

  // contentTitles의 키를 기준으로 메인 콘텐츠 구성
  const mainIndexes = Object.keys(contentTitles).sort(
    (a, b) => Number(a) - Number(b)
  );

  mainIndexes.forEach((mainIndex) => {
    const contentTitle = contentTitles[mainIndex] || "";
    const contentSub: { title: string; content: string }[] = [];

    // 해당 메인 인덱스의 서브 콘텐츠들 수집
    Object.keys(contentSubs).forEach((subKey) => {
      const [subMainIndex] = subKey.split("-");
      if (subMainIndex === mainIndex) {
        const subContent = contentSubs[subKey];
        contentSub.push({
          title: subContent.title || "",
          content: subContent.content || "",
        });
      }
    });

    // 서브 콘텐츠들을 서브 인덱스 순으로 정렬
    contentSub.sort((a, b) => {
      const aKey = Object.keys(contentSubs).find(
        (key) =>
          key.startsWith(`${mainIndex}-`) &&
          contentSubs[key].title === a.title &&
          contentSubs[key].content === a.content
      );
      const bKey = Object.keys(contentSubs).find(
        (key) =>
          key.startsWith(`${mainIndex}-`) &&
          contentSubs[key].title === b.title &&
          contentSubs[key].content === b.content
      );

      const aSubIndex = Number(aKey?.split("-")[1] || 0);
      const bSubIndex = Number(bKey?.split("-")[1] || 0);

      return aSubIndex - bSubIndex;
    });

    // 서브 콘텐츠가 없으면 빈 배열 하나라도 넣어줌
    if (contentSub.length === 0) {
      contentSub.push({ title: "", content: "" });
    }

    result.push({
      contentTitle,
      contentSub,
    });
  });

  // 결과가 비어있으면 기본값 반환
  if (result.length === 0) {
    return [
      {
        contentTitle: "",
        contentSub: [{ title: "", content: "" }],
      },
    ];
  }

  return result;
}
