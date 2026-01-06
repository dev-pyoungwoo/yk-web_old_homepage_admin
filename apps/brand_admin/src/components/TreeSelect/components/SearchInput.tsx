import { Search, X } from "lucide-react";
import React from "react";
import { useTreeSelectContext } from "../context/TreeSelectContext";

export const SearchInput: React.FC = () => {
  const { searchTerm, setSearchTerm } = useTreeSelectContext();

  return (
    <div className="p-4 border-b border-gray-200">
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="검색..."
          style={{ paddingLeft: "4rem" }}
          className="w-full pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 text-base font-medium"
        />
        <Search
          size={22}
          className="absolute left-3.5 top-1/2 transform -translate-y-1/2 text-gray-400"
        />
        {searchTerm && (
          <X
            size={22}
            className="absolute right-3.5 top-1/2 transform -translate-y-1/2 text-gray-400 cursor-pointer hover:text-gray-600"
            onClick={() => setSearchTerm("")}
          />
        )}
      </div>
    </div>
  );
};
