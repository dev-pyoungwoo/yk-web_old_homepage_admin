export type Preset = { label: string; html?: string };

export const PRESETS: Preset[] = [
  { label: "title", html: "<title>페이지 제목</title>" },
  {
    label: "meta:description",
    html: '<meta name="description" content="설명 텍스트">',
  },
  {
    label: "link:canonical",
    html: '<link rel="canonical" href="https://example.com/">',
  },
  {
    label: "script:gtm",
    html: `<!-- Google Tag Manager -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0], j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-XXXX');</script>`,
  },
  {
    label: "noscript:gtm",
    html: `<noscript><iframe src=\"https://www.googletagmanager.com/ns.html?id=GTM-XXXX\" height=\"0\" width=\"0\" style=\"display:none;visibility:hidden\"></iframe></noscript>`,
  },
  {
    label: "og:title",
    html: '<meta property="og:title" content="페이지 제목">',
  },
  {
    label: "og:description",
    html: '<meta property="og:description" content="페이지 설명">',
  },
  {
    label: "og:image",
    html: '<meta property="og:image" content="https://example.com/og.jpg">',
  },
  {
    label: "og:url",
    html: '<meta property="og:url" content="https://example.com/">',
  },
  { label: "og:type", html: '<meta property="og:type" content="website">' },
  {
    label: "og:site_name",
    html: '<meta property="og:site_name" content="사이트 이름">',
  },
];
