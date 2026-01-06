import { useEffect } from "react";
import { InfoButton } from "@/components/buttons";

export type KaKaoAddressProps = {
  zonecode: string; // 우편번호
  address: string; // 도로명 주소
  jibunAddress: string; // 지번 주소
  userSelectedType: "R" | "J"; // R 도로명, J 지번
  [key: string]: unknown;
};

type PostcodeConstructor = new (options: {
  oncomplete: (data: KaKaoAddressProps) => void;
  animation?: boolean;
  width?: number;
  height?: number;
}) => {
  open({ left, top }: { left?: number; top?: number }): void; // 팝업 열기
  embed(target: HTMLElement): void; // 특정 영역에 삽입
};

// window.daum 타입을 로컬로 선언 (타입 확장)
interface CustomWindow extends Window {
  daum?: {
    Postcode: PostcodeConstructor;
  };
}

interface KaKaoAddressButtonProps {
  onChange: (data: KaKaoAddressProps) => void;
}

const addScriptAndGetUnmountFunction = (src: string) => {
  const prevScript: HTMLScriptElement | null = document.querySelector(
    `script[src='${src}']`
  );
  const script = prevScript ? prevScript : document.createElement("script");

  if (!prevScript) {
    script.src = src;
    script.async = true;
    document.body.appendChild(script);
  }

  return () => {
    document.body.removeChild(script);
  };
};

const KaKaoAddressButton = ({ onChange }: KaKaoAddressButtonProps) => {
  useEffect(() => {
    return addScriptAndGetUnmountFunction(
      "//t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js"
    );
  }, []);

  const handlePostcode = () => {
    // window를 확장하여 daum 객체를 타입 안전하게 접근
    const { daum } = window as CustomWindow;

    if (daum?.Postcode) {
      const width = 500; //팝업의 너비
      const height = 600; //팝업의 높이
      new daum.Postcode({
        width,
        height,
        animation: true,
        oncomplete: (data) => {
          onChange(data);
        },
      }).open({
        left: (window.innerWidth - width) / 2 + window.screenX,
        top: (window.innerHeight - height) / 2 + window.screenY,
      });
    } else {
      console.error("daum.Postcode가 로드되지 않았습니다.");
    }
  };

  return <InfoButton title={"주소 검색"} onClick={handlePostcode} />;
};

export default KaKaoAddressButton;
