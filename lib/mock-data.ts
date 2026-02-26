export type Severity = "critical" | "high" | "medium" | "low";
export type AlertStatus = "Open" | "In-Progress" | "Resolved";
export type SourceType = "Telegram" | "DarkWeb" | "Pastebin" | "GitHub" | "Other";

export interface ThreatLog {
    id: string;
    title: string;
    description: string;
    source: string;
    sourceType: SourceType;
    severity: Severity;
    status: AlertStatus;
    timestamp: string;
}

export interface LeakedCredential {
    id: string;
    email: string;
    source: string;
    dateLeaked: string;
    passwordPwned: boolean;
    domain: string;
}

const sources = ["Dark Web Forum", "Telegram Group", "Pastebin Archive", "Ransomware Blog", "Open Directory"];
const threatTypes = ["DDoS Attack Planned", "Phishing Campaign", "Zero-day Exploit Sale", "Malware Source Code Leak", "Ransomware Affiliation"];
const emails = ["admin@", "info@", "support@", "security@", "sales@", "marketing@", "dev@", "ceo@"];
const domains = ["example.com", "company.net", "corp.org", "enterprise.io", "tech.co", "startup.inc", "finance.global", "healthcare.med", "edu.uni", "gov.dept"];
const leakSources = ["Collection #1", "LinkedIn Breach 2012", "Canva Breach 2019", "Cit0day", "BreachCompilation", "Apollo", "Evite", "MySpace", "Adobe Breach 2013", "Zynga Breach"];

// Generate 50+ Threats
export interface MonitoredAssets {
    domains: string[];
    keywords: string[];
    workstations: string[];
    integrations?: Record<string, boolean>;
}

// Generate 50+ Threats
export const generateThreats = (count = 60, includeNoise = false, scopedAssets?: MonitoredAssets): ThreatLog[] => {
    return Array.from({ length: count }).map((_, i) => {
        const randomType = threatTypes[Math.floor(Math.random() * threatTypes.length)];
        const sevs: Severity[] = ["high", "medium", "low", "critical"];
        const sourceTypes: SourceType[] = ["Telegram", "DarkWeb", "Pastebin", "GitHub", "Other"];
        const statuses: AlertStatus[] = ["Open", "In-Progress", "Resolved"];

        // Base dates
        const dates = [
            new Date().toISOString(),
            new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
            new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
            new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        ];

        // If includeNoise is true, randomly scatter the time across the last 24 hours
        // This ensures the chart is not flat.
        let timestamp = dates[Math.floor(Math.random() * dates.length)];
        if (includeNoise && Math.random() > 0.3) {
            timestamp = new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24).toISOString();
        }

        let randomSource = sources[Math.floor(Math.random() * sources.length)];
        let title = `Potential ${randomType}`;
        let description = `Intelligence gathered from ${randomSource} indicates a ${randomType.toLowerCase()} targeting critical infrastructure or closely related sectors.`;

        // Scope to assets with high probability (80%)
        if (scopedAssets && Math.random() > 0.2) {
            const assetTypes = [];
            if (scopedAssets.domains && scopedAssets.domains.length > 0) assetTypes.push('domain');
            if (scopedAssets.keywords && scopedAssets.keywords.length > 0) assetTypes.push('keyword');
            if (scopedAssets.workstations && scopedAssets.workstations.length > 0) assetTypes.push('workstation');
            if (scopedAssets.integrations && Object.values(scopedAssets.integrations).some(v => v)) assetTypes.push('integration');

            if (assetTypes.length > 0) {
                const targetType = assetTypes[Math.floor(Math.random() * assetTypes.length)];
                if (targetType === 'domain') {
                    const domain = scopedAssets.domains[Math.floor(Math.random() * scopedAssets.domains.length)];
                    title = `Domain Targeting: ${domain}`;
                    description = `Threat actors discussing ${randomType.toLowerCase()} against ${domain} observed on ${randomSource}.`;
                } else if (targetType === 'keyword') {
                    const keyword = scopedAssets.keywords[Math.floor(Math.random() * scopedAssets.keywords.length)];
                    title = `Keyword Mention: ${keyword}`;
                    description = `High-risk mention of "${keyword}" detected in ${randomSource} related to ${randomType.toLowerCase()}.`;
                } else if (targetType === 'workstation') {
                    const ws = scopedAssets.workstations[Math.floor(Math.random() * scopedAssets.workstations.length)];
                    title = `Workstation Targeted: ${ws}`;
                    description = `Lateral movement or potential ${randomType.toLowerCase()} aimed at internal endpoint ${ws}.`;
                } else if (targetType === 'integration') {
                    const enabledIntegrations = Object.entries(scopedAssets.integrations || {}).filter(([_, v]) => v).map(([k]) => k);
                    const integration = enabledIntegrations[Math.floor(Math.random() * enabledIntegrations.length)];
                    title = `Integration Anomaly: ${integration}`;
                    description = `Suspicious activity via the connected ${integration.toUpperCase()} integration resembling ${randomType.toLowerCase()}.`;
                }
            }
        }

        return {
            id: `thr-${i}-${Date.now()}`,
            title,
            description,
            source: randomSource,
            sourceType: sourceTypes[Math.floor(Math.random() * sourceTypes.length)],
            // Noise items are highly likely to be low or medium severity
            severity: includeNoise && Math.random() > 0.2 ? (Math.random() > 0.5 ? "low" : "medium") : sevs[Math.floor(Math.random() * sevs.length)],
            status: includeNoise && Math.random() > 0.5 ? "Resolved" : statuses[Math.floor(Math.random() * statuses.length)],
            timestamp: timestamp,
        };
    });
};

// Generate 200+ Credentials
export const generateCredentials = (count = 250): LeakedCredential[] => {
    return Array.from({ length: count }).map((_, i) => {
        const domain = domains[Math.floor(Math.random() * domains.length)];
        const emailPrefix = emails[Math.floor(Math.random() * emails.length)];
        const source = leakSources[Math.floor(Math.random() * leakSources.length)];
        const dates = [
            "2023-11-14T00:00:00Z",
            "2022-05-21T00:00:00Z",
            "2021-08-09T00:00:00Z",
            "2019-02-11T00:00:00Z",
            "2020-10-30T00:00:00Z",
        ];

        return {
            id: `cred-${i}-${Date.now()}`,
            email: `${emailPrefix}${domain}`,
            source,
            dateLeaked: dates[Math.floor(Math.random() * dates.length)],
            passwordPwned: Math.random() > 0.3, // 70% chance of having a password leak
            domain,
        };
    });
};

export const MOCK_THREATS = generateThreats(100, true);
export const MOCK_CREDENTIALS = generateCredentials(210);
