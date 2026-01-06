import { Issue, PageDoc } from "@/app/meta-scripts/type";
import {
  countContains,
  getMeta,
  getMetaContent,
  hasTitle,
  looksLikeTag,
} from "@/app/meta-scripts/utils";

export function analyze(doc: PageDoc): Issue[] {
  const issues: Issue[] = [];

  // 1) 기본 형식 + 단일 태그 제한
  doc.head.forEach((t, i) => {
    if (!looksLikeTag(t))
      issues.push({
        level: "error",
        message: `HEAD ${i + 1}번 유효한 태그 아님`,
      });
  });
  doc.body.forEach((t, i) => {
    if (!looksLikeTag(t))
      issues.push({
        level: "error",
        message: `BODY ${i + 1}번 유효한 태그 아님`,
      });
  });

  // 2) 기본 SEO
  if (!hasTitle(doc.head))
    issues.push({ level: "warn", message: "<title> 태그 없음" });
  if (!getMeta(doc.head, "name", "description"))
    issues.push({ level: "warn", message: "meta description 없음" });

  // 3) OG 세트 권장/검증
  const ogTitle = getMeta(doc.head, "property", "og:title");
  const ogDesc = getMeta(doc.head, "property", "og:description");
  const ogImage = getMeta(doc.head, "property", "og:image");
  const ogUrl = getMeta(doc.head, "property", "og:url");
  const ogType = getMeta(doc.head, "property", "og:type");

  if (!ogTitle) issues.push({ level: "warn", message: "og:title 누락" });
  if (!ogDesc) issues.push({ level: "warn", message: "og:description 누락" });
  if (!ogImage)
    issues.push({
      level: "warn",
      message: "og:image 누락 (미리보기 이미지가 표시되지 않을 수 있음)",
    });
  if (!ogUrl) issues.push({ level: "warn", message: "og:url 누락" });
  if (!ogType)
    issues.push({
      level: "warn",
      message: "og:type 누락 (website/article 등)",
    });

  const url = getMetaContent(ogUrl);
  if (url && !/^https?:\/\//i.test(url))
    issues.push({ level: "warn", message: "og:url 은 절대 URL 권장" });
  const img = getMetaContent(ogImage);
  if (img && !/^https?:\/\//i.test(img))
    issues.push({ level: "warn", message: "og:image 는 절대 URL 권장" });

  // 동일 property 중복
  const ogKeys = [
    "og:title",
    "og:description",
    "og:image",
    "og:url",
    "og:type",
    "og:site_name",
  ];
  ogKeys.forEach((k) => {
    const dup = doc.head.filter((t) =>
      new RegExp(`<meta[^>]*property=["']${k}["']`, "i").test(t)
    ).length;
    if (dup > 1)
      issues.push({ level: "warn", message: `${k} 태그 중복(${dup})` });
  });

  // 4) GTM/gtag 중복 & 설정 누락 의심
  const gtag = countContains(
    [...doc.head, ...doc.body],
    "googletagmanager.com/gtag"
  );
  const gtm = countContains(
    [...doc.head, ...doc.body],
    "googletagmanager.com/gtm"
  );
  if (gtag > 1)
    issues.push({ level: "warn", message: `gtag.js 중복 삽입(${gtag})` });
  if (gtm > 1)
    issues.push({ level: "warn", message: `gtm.js 중복 삽입(${gtm})` });
  const inline = [...doc.head, ...doc.body].join("\n");
  if (
    inline.includes("gtag('config', '')") ||
    inline.includes('gtag("config", "")') ||
    inline.includes("gtag('config', )")
  ) {
    issues.push({ level: "error", message: "gtag('config', <ID>) 값 누락" });
  }

  return issues;
}
