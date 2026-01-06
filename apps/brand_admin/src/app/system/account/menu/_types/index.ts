import { AuthMenu } from "../_api/authMenuApi";

export type { AuthMenu };

export type MenuTreeItemProps = {
  item: AuthMenu;
  level: number;
  onEdit: (item: AuthMenu) => void;
  onDelete: (item: AuthMenu) => void;
  onAddFolder: (parentId: number) => void;
  onAddMenuItem: (parentId: number) => void;
};

export type MenuFormType = "folder" | "menu" | "edit";

export type MenuDialogData = {
  type: MenuFormType;
  parentId?: number;
  item?: AuthMenu;
};
