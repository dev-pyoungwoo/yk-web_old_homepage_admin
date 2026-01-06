import { BackgroundDTO, InsertLawyer } from "@/app/api/service/lawyerApi";
import { DataType } from "@/components/inputs";

// export type LawyerBackgroundDtoOmitType = Omit<BackgroundDTO, "business"> & {
//   business: number[];
// };

// export type LawyerOmitType = Omit<
//   InsertLawyer,
//   // | "careerClassification"
//   // | "associationRegistrationSpecialization"
//   // | "enabledCenter"
//   "backgroundDTO"
// > & {
//   // careerClassification: number[];
//   // associationRegistrationSpecialization: number[];
//   // enabledCenter: (number | string)[];
//   backgroundDTO: LawyerBackgroundDtoOmitType;
// };

export type CustomDataType2 = DataType[];
