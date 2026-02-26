import { create } from "zustand";
import { persist, StateStorage, createJSONStorage } from "zustand/middleware";
import { ThreatLog, LeakedCredential, generateThreats, generateCredentials } from "@/lib/mock-data";
import { get, set, del } from "idb-keyval";

const idbStorage: StateStorage = {
    getItem: async (name: string): Promise<string | null> => {
        return (await get(name)) || null;
    },
    setItem: async (name: string, value: string): Promise<void> => {
        await set(name, value);
    },
    removeItem: async (name: string): Promise<void> => {
        await del(name);
    },
};

interface SentinelState {
    threatFeed: ThreatLog[];
    leakedCredentials: LeakedCredential[];
    riskScore: number;
    hasInitialized: boolean;
    monitoredAssets: {
        domains: string[];
        keywords: string[];
        workstations: string[];
    };
    integrations: Record<string, boolean>;
    initializeData: () => Promise<void>;
    addThreatLog: (log: ThreatLog) => void;
    removeThreatLog: (id: string) => void;
    updateThreatStatus: (id: string, status: ThreatLog['status']) => void;
    addDomain: (domain: string) => void;
    removeDomain: (domain: string) => void;
    addKeyword: (keyword: string) => void;
    removeKeyword: (keyword: string) => void;
    addWorkstation: (workstation: string) => void;
    removeWorkstation: (workstation: string) => void;
    toggleIntegration: (integration: string, enabled: boolean) => void;
}

export const useSentinelStore = create<SentinelState>()(
    persist(
        (set, get) => ({
            threatFeed: [],
            leakedCredentials: [],
            riskScore: 0,
            hasInitialized: false,
            monitoredAssets: {
                domains: ["*.lumina.io"],
                keywords: ["INTERNAL_ONLY", "SECRET_KEY_2026"],
                workstations: ["WKSTN-SEC-01", "WKSTN-DEV-04"],
            },
            integrations: {
                telegram: true,
                whatsapp: false,
                slack: true,
                github: true,
            },

            initializeData: async () => {
                if (get().hasInitialized) return;

                try {
                    // Generate mock intelligence natively with proper scope
                    const threats = generateThreats(100, true, { ...get().monitoredAssets, integrations: get().integrations });
                    const credentials = generateCredentials(200);

                    // Calculate a rough "risk score" based on the data
                    // For example, 10 + 2 for every critical threat + 0.5 for every credential leak
                    const criticalThreats = threats.filter((t: ThreatLog) => t.severity === "critical").length;
                    let calculatedRisk = 10 + criticalThreats * 2 + credentials.length * 0.1;
                    calculatedRisk = Math.min(100, Math.round(calculatedRisk));

                    set({
                        threatFeed: threats,
                        leakedCredentials: credentials,
                        riskScore: calculatedRisk,
                        hasInitialized: true,
                    });
                } catch (error) {
                    console.error("Failed to initialize sentinel data:", error);
                    throw error;
                }
            },

            addThreatLog: (log) => set((state) => ({ threatFeed: [log, ...state.threatFeed] })),
            removeThreatLog: (id) => set((state) => ({ threatFeed: state.threatFeed.filter((t) => t.id !== id) })),
            updateThreatStatus: (id, status) => set((state) => ({
                threatFeed: state.threatFeed.map(t => t.id === id ? { ...t, status } : t)
            })),
            addDomain: (domain) => set((state) => ({
                monitoredAssets: { ...state.monitoredAssets, domains: [...state.monitoredAssets.domains, domain] }
            })),
            removeDomain: (domain) => set((state) => ({
                monitoredAssets: { ...state.monitoredAssets, domains: state.monitoredAssets.domains.filter(d => d !== domain) }
            })),
            addKeyword: (keyword) => set((state) => ({
                monitoredAssets: { ...state.monitoredAssets, keywords: [...state.monitoredAssets.keywords, keyword] }
            })),
            removeKeyword: (keyword) => set((state) => ({
                monitoredAssets: { ...state.monitoredAssets, keywords: state.monitoredAssets.keywords.filter(k => k !== keyword) }
            })),
            addWorkstation: (workstation) => set((state) => ({
                monitoredAssets: { ...state.monitoredAssets, workstations: [...state.monitoredAssets.workstations, workstation] }
            })),
            removeWorkstation: (workstation) => set((state) => ({
                monitoredAssets: { ...state.monitoredAssets, workstations: state.monitoredAssets.workstations.filter(w => w !== workstation) }
            })),
            toggleIntegration: (integration, enabled) => set((state) => ({
                integrations: { ...state.integrations, [integration]: enabled }
            })),
        }),
        {
            name: "sentinel-storage", // unique name
            storage: createJSONStorage(() => idbStorage),
            partialize: (state) => ({ monitoredAssets: state.monitoredAssets, integrations: state.integrations }), // Persist monitoredAssets and integrations
        }
    )
);

// Computed Selectors
export const selectThreatsPerHour = (state: SentinelState) => {
    // Generate buckets for the last 24 hours
    const now = new Date();
    const buckets: Record<string, number> = {};

    // Initialize 24-hour buckets (e.g. 00:00, 01:00...)
    for (let i = 23; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 60 * 60 * 1000);
        // format as HH:00
        const hour = d.getHours().toString().padStart(2, '0') + ':00';
        buckets[hour] = 0;
    }

    // Count threats in each bucket
    state.threatFeed.forEach(threat => {
        const threatDate = new Date(threat.timestamp);
        // Only count if within last 24 hours
        if (now.getTime() - threatDate.getTime() <= 24 * 60 * 60 * 1000) {
            const hour = threatDate.getHours().toString().padStart(2, '0') + ':00';
            if (buckets[hour] !== undefined) {
                buckets[hour]++;
            }
        }
    });

    return Object.entries(buckets).map(([time, value]) => ({ time, value }));
};
