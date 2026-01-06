const strip = (s: string) => (s || "").trim();
const looksLikeTag = (s: string) => {
  const x = strip(s);
  return x.startsWith("<") && x.endsWith(">");
};
const hasTitle = (head: string[]) =>
  head.some((t) => t.toLowerCase().includes("<title"));
const getMeta = (head: string[], attr: "name" | "property", key: string) =>
  head.find((t) => new RegExp(`<meta[^>]*${attr}=["']${key}["']`, "i").test(t));
const getMetaContent = (tag?: string) => {
  if (!tag) return undefined;
  const m = tag.match(/content=["']([^"']+)["']/i);
  return m?.[1];
};
const countContains = (arr: string[], needle: string) =>
  arr.reduce((n, t) => n + (t.includes(needle) ? 1 : 0), 0);

export {
  strip,
  looksLikeTag,
  hasTitle,
  getMeta,
  getMetaContent,
  countContains,
};
