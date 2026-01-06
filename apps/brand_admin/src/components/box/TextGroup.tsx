import { ReactNode } from "react";

export default function TextGroup({ children }: { children: ReactNode }) {
  return (
    <section
      className={
        "border-t border-solid border-gray-200 rounded overflow-hidden"
      }>
      {children}
    </section>
  );
}
