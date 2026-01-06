import { BoardBusinessSearchParams, findBoardBusinessCaseByAll } from "@/app/api/service/boardBusinessCaseApi";
import { useQuery } from "@tanstack/react-query";



const useBusinessCaseQuery = (page: number = 0, size: number = 50, conditions: BoardBusinessSearchParams = {}) => {
  return useQuery({
    queryKey: ["businessCase", page, size, conditions],
    queryFn: () => findBoardBusinessCaseByAll(page, size, conditions),
  });
};

export default useBusinessCaseQuery;