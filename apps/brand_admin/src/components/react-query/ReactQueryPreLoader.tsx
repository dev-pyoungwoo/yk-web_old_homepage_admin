import { dehydrate, QueryClient } from "@tanstack/react-query";
import ReactQueryProvider from "./ReactQueryProvider";
import { CommonCodeSelect } from "@/app/api/service/commonCodeApi";
import { LawyerSelect } from "@/app/api/service/lawyerApi";
import { BranchInformationSelect } from "@/app/api/service/branchInformationApi";


const queryClient = new QueryClient();


const ReactQueryPreLoader = ({ children }: { children: React.ReactNode }) => {    
    const dehydratedState = dehydrate(queryClient);

    queryClient.prefetchQuery({
        queryKey: ["common-code"],
        queryFn: () => CommonCodeSelect(),
    });

    queryClient.prefetchQuery({
        queryKey: ["lawyer"],
        queryFn: () => LawyerSelect(),
    });

    queryClient.prefetchQuery({
        queryKey: ["branch-information"],
        queryFn: () => BranchInformationSelect(),
    });

    return (
        <ReactQueryProvider dehydratedState={dehydratedState}>
            {children}
        </ReactQueryProvider>
    );
};

export default ReactQueryPreLoader;