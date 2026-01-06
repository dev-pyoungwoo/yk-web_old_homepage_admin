'use client';

import { DehydratedState, HydrationBoundary, QueryClient, QueryClientProvider } from "@tanstack/react-query";


const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            staleTime: 1000 * 60 * 5,
            gcTime: 1000 * 60 * 5,
            refetchOnMount: true,
            refetchOnReconnect: true,
            refetchInterval: false,
        },
    },
});


const ReactQueryProvider = ({ children, dehydratedState }: { children: React.ReactNode, dehydratedState: DehydratedState }) => {
    return (
        <QueryClientProvider client={queryClient}>
            <HydrationBoundary state={dehydratedState}>
                {children}
            </HydrationBoundary>
        </QueryClientProvider>
    );
};

export default ReactQueryProvider;