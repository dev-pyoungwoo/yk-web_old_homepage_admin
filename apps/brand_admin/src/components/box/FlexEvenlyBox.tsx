import { ReactNode } from "react";

interface Props {
  className?: string;
  children: ReactNode;
}

const FlexEvenlyBox = ({ className, children }: Props) => {
  return <div className={`flex justify-evenly ${className}`}>{children}</div>;
};

export default FlexEvenlyBox;
