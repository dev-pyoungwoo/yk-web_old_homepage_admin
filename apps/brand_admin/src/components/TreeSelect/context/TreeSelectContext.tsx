import React, { createContext, useContext } from "react";
import { TreeSelectContextType } from "../types";

const TreeSelectContext = createContext<TreeSelectContextType | null>(null);

export const useTreeSelectContext = () => {
  const context = useContext(TreeSelectContext);
  if (!context) {
    throw new Error(
      "useTreeSelectContext must be used within a TreeSelectProvider"
    );
  }
  return context;
};

export const TreeSelectProvider: React.FC<{
  value: TreeSelectContextType;
  children: React.ReactNode;
}> = ({ value, children }) => {
  return (
    <TreeSelectContext.Provider value={value}>
      {children}
    </TreeSelectContext.Provider>
  );
};
