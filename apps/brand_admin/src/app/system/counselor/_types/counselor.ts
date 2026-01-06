export type NaverWorksType = "MAIN_OFFICE" | "PLANNING_TEAM";

export type Counselor = {
  id: number;
  name: string;
  email: string;
  phone: string;
  type: NaverWorksType;
  createdAt?: string;
  updatedAt?: string;
};

export type CounselorFormData = Omit<
  Counselor,
  "id" | "createdAt" | "updatedAt"
>;

export type CounselorSearchParams = {
  searchText?: string;
  type?: NaverWorksType | "";
};
