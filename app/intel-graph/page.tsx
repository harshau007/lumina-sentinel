"use client";

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';

// Force graph needs to be dynamically imported with SSR disabled
const ForceGraph = dynamic(() => import('@/components/intel-graph/force-graph'), {
    ssr: true,
    loading: () => (
        <div className="w-full h-[800px] flex items-center justify-center bg-background/50 border border-border/50 rounded-lg">
            <div className="flex flex-col items-center gap-4">
                <Skeleton className="w-[100px] h-[100px] rounded-full" />
                <Skeleton className="w-[200px] h-4" />
                <Skeleton className="w-[150px] h-4" />
            </div>
        </div>
    )
});

export default function IntelGraphPage() {
    return (
        <div className="flex flex-col h-[calc(100vh-8rem)] w-full max-w-[1600px] mx-auto animate-in fade-in duration-700">
            <div className="flex justify-between items-end mb-4 shrink-0">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-muted-foreground text-sm">Intelligence Graph</span>
                        <span className="text-muted-foreground text-sm">›</span>
                        <span className="text-primary text-sm font-medium">Live Investigation</span>
                    </div>
                </div>
            </div>

            <div className="flex-1 relative rounded-lg overflow-hidden border border-border/50 bg-background/50 backdrop-blur">
                <ForceGraph />
            </div>
        </div>
    );
}
