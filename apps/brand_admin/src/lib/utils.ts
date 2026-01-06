import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const fallbackCopyToClipboard = async (text: string) => {
  const textarea = document.createElement("textarea");
  textarea.textContent = text;
  textarea.style.position = "fixed"; // Avoid scrolling
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  try {
    document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
};

export const copyToClipboard = (text: string) => {
  return ((text: string) => {
    const clipboard = navigator?.clipboard;

    if (clipboard) {
      return clipboard
        .writeText(text)
        .then(() => text)
        .catch(() => fallbackCopyToClipboard(text));
    }

    return fallbackCopyToClipboard(text);
  })(text);
};

/* 이미지 경로 */
export const getImgUrl = (url: string) => {
  if (!url) return "";
  return process.env.NEXT_PUBLIC_IMG_BASE_URL + url;
};
