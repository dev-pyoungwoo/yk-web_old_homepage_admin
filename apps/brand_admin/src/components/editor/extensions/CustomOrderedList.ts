import { OrderedList } from "@tiptap/extension-ordered-list";

export const CustomOrderedList = OrderedList.extend({
  renderHTML({ HTMLAttributes }) {
    return [
      "ol",
      {
        ...HTMLAttributes,
        style:
          "list-style-type: decimal; font-size:2rem; padding-left: 2.5rem;",
      },
      0,
    ];
  },
});
