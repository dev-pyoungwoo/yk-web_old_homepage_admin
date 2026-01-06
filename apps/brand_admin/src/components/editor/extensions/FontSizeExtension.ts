import { Extension } from "@tiptap/core";

// ChainedCommands 타입을 확장하여 새 명령어 추가
declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    fontSize: {
      /**
       * 글자 크기 설정
       */
      setFontSize: (fontSize: string) => ReturnType;
      /**
       * 글자 크기 제거
       */
      unsetFontSize: () => ReturnType;
    };
  }
}

export const FontSize = Extension.create({
  name: "fontSize",

  addOptions() {
    return {
      types: ["textStyle"],
    };
  },

  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize || null,
            renderHTML: (attributes) => {
              if (!attributes.fontSize) {
                return {};
              }
              return {
                style: `font-size: ${attributes.fontSize}`,
              };
            },
          },
        },
      },
    ];
  },

  addCommands() {
    return {
      setFontSize:
        (fontSize) =>
        ({ chain }) => {
          return chain().setMark("textStyle", { fontSize }).run();
        },
      unsetFontSize:
        () =>
        ({ chain }) => {
          return chain()
            .setMark("textStyle", { fontSize: null })
            .removeEmptyTextStyle()
            .run();
        },
    };
  },

  // 현재 선택된 노드의 폰트 사이즈를 가져오는 도우미 함수
  addKeyboardShortcuts() {
    return {}; // 필요한 경우 단축키 추가
  },
});
