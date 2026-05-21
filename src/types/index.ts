export interface SearchEngine {
  id: string;
  name: string;
  url: string;
  icon: string | null;
  color: string | null;
  isDefault: boolean;
  order: number;
}

export interface Bookmark {
  id: string;
  type: "directory" | "url";
  name: string;
  url: string | null;
  iconUrl: string | null;
  order: number;
  isExpanded: boolean;
  parentId: string | null;
  children?: Bookmark[];
  createdAt: string;
  updatedAt: string;
}

export type ModalType =
  | "add-directory"
  | "add-url"
  | "edit-url"
  | "edit-directory"
  | "delete";

export interface ModalState {
  type: ModalType;
  parentId?: string | null;
  data?: Partial<Bookmark>;
}
