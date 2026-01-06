import { BulletList } from "@tiptap/extension-bullet-list";

export const CustomBulletList = BulletList.extend({
  renderHTML({ HTMLAttributes }) {
    return [
      "ul",
      {
        ...HTMLAttributes,
        style: "list-style-type: disc; padding-left: 2.5rem;",
      },
      0,
    ];
  },
});
