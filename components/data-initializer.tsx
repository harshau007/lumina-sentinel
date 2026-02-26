"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useSentinelStore } from "@/store/useSentinelStore";

export function DataInitializer({ children }: { children: React.ReactNode }) {
    const { initializeData, hasInitialized } = useSentinelStore();

    useEffect(() => {
        if (!hasInitialized) {
            toast.promise(initializeData(), {
                loading: "Synchronizing Threat Intelligence...",
                success: "Threat Intelligence Synchronized",
                error: "Failed to synchronize intelligence",
            });
        }
    }, [hasInitialized, initializeData]);

    return <>{children}</>;
}
