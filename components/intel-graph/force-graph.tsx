"use client";

import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import dynamic from 'next/dynamic';
import type { ForceGraphMethods, NodeObject, LinkObject } from 'react-force-graph-2d';
import { useSentinelStore } from '@/store/useSentinelStore';
import { toast } from 'sonner';
import { Layers, Monitor, Target, Bug, Server, Shield, Search, X } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';

const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), { ssr: false });
import { NodePanel } from './node-panel';

// SVG Icons payload
const shieldSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%2310b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/></svg>`;
const bugSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%23ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/><path d="M6.53 9C4.6 8.8 3 7.1 3 5"/><path d="M17.47 9c1.93-.2 3.53-1.9 3.53-4"/><path d="M8 14H4"/><path d="M20 14h-4"/><path d="M16 19.5 19 23"/><path d="M8 19.5 5 23"/></svg>`;
const globeSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%233b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`;
const keySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%23f97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/></svg>`;
const linkSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%238b5cf6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`;

const imgShield = typeof window !== 'undefined' ? new Image() : null;
if (imgShield) imgShield.src = `data:image/svg+xml;charset=utf-8,${shieldSvg}`;

const imgBug = typeof window !== 'undefined' ? new Image() : null;
if (imgBug) imgBug.src = `data:image/svg+xml;charset=utf-8,${bugSvg}`;

const imgGlobe = typeof window !== 'undefined' ? new Image() : null;
if (imgGlobe) imgGlobe.src = `data:image/svg+xml;charset=utf-8,${globeSvg}`;

const imgKey = typeof window !== 'undefined' ? new Image() : null;
if (imgKey) imgKey.src = `data:image/svg+xml;charset=utf-8,${keySvg}`;

const imgLink = typeof window !== 'undefined' ? new Image() : null;
if (imgLink) imgLink.src = `data:image/svg+xml;charset=utf-8,${linkSvg}`;

// Define our node and link types
type NodeType = 'Organization' | 'Asset' | 'ThreatActor' | 'C2' | 'Malware' | 'Subnet' | 'Domain' | 'Keyword' | 'Integration';

export interface GraphNode extends NodeObject {
    id: string;
    label: string;
    type: NodeType;
    val: number; // Size
    color: string;
    // Metadata for the side panel
    firstSeen?: string;
    lastActive?: string;
    associatedUser?: string;
    ioc?: string;
    description?: string;
    riskScore?: number;
    timeline?: { time: string; event: string }[];
    mitreTechniques?: string[];
    isProtected?: boolean;
}

export interface GraphLink extends LinkObject {
    source: string | GraphNode;
    target: string | GraphNode;
    color?: string;
    value?: number;
    isInfected?: boolean;
}

const baseNodes: GraphNode[] = [
    { id: 'org', label: 'MY ORGANIZATION', type: 'Organization', val: 5, color: '#00D1FF' },

    // Assets
    { id: 'ws-subnet', label: 'User Subnet (3)', type: 'Subnet', val: 5, color: '#3b82f6', isProtected: true },
    { id: 'ws01', label: 'Workstation-01', type: 'Asset', val: 3, color: '#3b82f6', firstSeen: '2023-01-15 09:00', lastActive: 'Just now', associatedUser: 'j.smith@lumina.corp', riskScore: 12, isProtected: true },
    { id: 'ws02', label: 'Workstation-02', type: 'Asset', val: 3, color: '#3b82f6', firstSeen: '2023-02-10 10:30', lastActive: '2 mins ago', associatedUser: 'a.jones@lumina.corp', riskScore: 5, isProtected: true },
    { id: 'ws03', label: 'Workstation-03', type: 'Asset', val: 3, color: '#3b82f6', firstSeen: '2023-03-12 11:10', lastActive: '45 mins ago', associatedUser: 'b.wayne@lumina.corp', riskScore: 2, isProtected: true },
    { id: 'ws04', label: 'Workstation-04', type: 'Asset', val: 3, color: '#FF3333', firstSeen: '2023-10-25 14:20', lastActive: 'Active beacon', associatedUser: 'm.thompson@lumina.corp', description: 'This node is currently beaconing to a known C2 server. Lateral movement attempts detected via SMB.', riskScore: 85, timeline: [{ time: '14:20', event: 'Initial Access' }, { time: '14:25', event: 'Execution (PowerShell)' }, { time: '14:30', event: 'Lateral Movement (SMB)' }] },
    { id: 'srv01', label: 'DB-Prod-01', type: 'Asset', val: 4, color: '#3b82f6', firstSeen: '2022-11-05 00:00', lastActive: 'Just now', riskScore: 2, isProtected: true },

    // Threats
    { id: 'breachhq', label: 'BreachForums', type: 'ThreatActor', val: 3, color: '#64748b' },
    { id: 'emotet', label: 'Win32/Emotet.C', type: 'Malware', val: 4, color: '#FF3333', ioc: '192.168.1.105', firstSeen: '2023-10-27 08:42', lastActive: 'Just now', description: 'Active Trojan attempting to exfiltrate data and download additional payloads.', riskScore: 98, mitreTechniques: ['T1071 - Application Layer Protocol', 'T1059 - Command and Scripting Interpreter', 'T1105 - Ingress Tool Transfer'] },
    { id: 'c2alpha', label: 'c2-server-alpha.xyz', type: 'C2', val: 3, color: '#f97316' },
];

const baseLinks: GraphLink[] = [
    { source: 'ws-subnet', target: 'org' },
    { source: 'ws01', target: 'ws-subnet' },
    { source: 'ws02', target: 'ws-subnet' },
    { source: 'ws03', target: 'ws-subnet' },
    { source: 'ws04', target: 'org' },
    { source: 'srv01', target: 'org' },
    { source: 'breachhq', target: 'org', color: 'rgba(100, 116, 139, 0.4)' }, // Distant threat
    { source: 'emotet', target: 'ws04', color: '#FF3333', isInfected: true }, // Active Infection
    { source: 'c2alpha', target: 'emotet', color: '#f97316', isInfected: true }, // C2 controlling malware
];

export default function CyberForceGraph() {
    const fgRef = useRef<ForceGraphMethods | undefined>(undefined);
    const [containerDimensions, setContainerDimensions] = useState({ width: 800, height: 600 });
    const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
    const [hoverNode, setHoverNode] = useState<GraphNode | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Graph Layers state
    const [showAssets, setShowAssets] = useState(true);
    const [showThreats, setShowThreats] = useState(true);
    const [showDarkWeb, setShowDarkWeb] = useState(true);
    const [showSafeSubnet, setShowSafeSubnet] = useState(true); // Expanded vs collapsed
    const [searchQuery, setSearchQuery] = useState("");

    // Global Feed
    const threatFeed = useSentinelStore(state => state.threatFeed);
    const monitoredAssets = useSentinelStore(state => state.monitoredAssets);
    const integrations = useSentinelStore(state => state.integrations);
    const [criticalLogsCount, setCriticalLogsCount] = useState(0);

    // Watch for new Critical Threats in store to trigger notifications/animations
    useEffect(() => {
        const critCount = threatFeed.filter(t => t.severity === 'critical').length;
        if (critCount > criticalLogsCount) {
            // A new critical log entered
            toast.info('New Malicious Connection Detected', {
                description: 'Workstation-04 is attempting to reach an unknown IP over port 4444.',
                duration: 6000,
                icon: <Bug className="w-4 h-4 text-destructive" />
            });

            // Animation flash
            if (fgRef.current) {
                // Focus on the infected node
                const node = baseNodes.find(n => n.id === 'ws04');
                if (node && node.x && node.y) {
                    fgRef.current.centerAt(node.x, node.y, 800);
                    fgRef.current.zoom(2.5, 800);
                }
            }
        }
        setCriticalLogsCount(critCount);
    }, [threatFeed, criticalLogsCount]);

    // Update dimensions on resize
    useEffect(() => {
        if (!containerRef.current) return;

        const updateDimensions = () => {
            if (containerRef.current) {
                const { width, height } = containerRef.current.getBoundingClientRect();
                setContainerDimensions({ width, height });
            }
        };

        updateDimensions();
        const observer = new ResizeObserver(updateDimensions);
        observer.observe(containerRef.current);

        return () => observer.disconnect();
    }, []);

    // Filter data based on toggles
    const graphData = useMemo(() => {
        // Build dynamic nodes from store
        const dynamicNodes: GraphNode[] = [];
        const dynamicLinks: GraphLink[] = [];

        // Domains
        monitoredAssets.domains.forEach((domain, idx) => {
            const id = `domain-${idx}`;
            dynamicNodes.push({ id, label: domain, type: 'Domain', val: 2, color: '#3b82f6' });
            dynamicLinks.push({ source: id, target: 'org', value: 1, color: 'rgba(59, 130, 246, 0.4)' });
        });

        // Keywords
        monitoredAssets.keywords.forEach((keyword, idx) => {
            const id = `keyword-${idx}`;
            dynamicNodes.push({ id, label: keyword, type: 'Keyword', val: 2, color: '#f97316' });
            dynamicLinks.push({ source: id, target: 'org', value: 1, color: 'rgba(249, 115, 22, 0.4)' });
        });

        // Integrations
        Object.entries(integrations).forEach(([name, enabled]) => {
            if (enabled) {
                const id = `integration-${name}`;
                dynamicNodes.push({ id, label: name.charAt(0).toUpperCase() + name.slice(1), type: 'Integration', val: 3, color: '#8b5cf6' });
                dynamicLinks.push({ source: id, target: 'org', value: 2, color: 'rgba(139, 92, 246, 0.4)' });
            }
        });

        // Workstations
        monitoredAssets.workstations.forEach((ws, idx) => {
            const id = `ws-dynamic-${idx}`;
            dynamicNodes.push({ id, label: ws, type: 'Asset', val: 3, color: '#3b82f6', isProtected: true });
            dynamicLinks.push({ source: id, target: 'ws-subnet' });
        });

        // Map Alerts from Threat Feed
        threatFeed.filter(t => t.status !== 'Resolved').forEach((alert) => {
            const alertId = `alert-${alert.id}`;
            dynamicNodes.push({
                id: alertId,
                label: alert.severity === 'critical' ? 'CRITICAL ALERT' : 'THREAT',
                type: 'Malware',
                val: alert.severity === 'critical' ? 4 : 3,
                color: alert.severity === 'critical' ? '#FF3333' : '#f97316',
                description: alert.description,
                riskScore: alert.severity === 'critical' ? 95 : 70
            });

            // Find target node based on title
            let targetId = 'org'; // fallback
            if (alert.title.startsWith('Domain Targeting: ')) {
                const domain = alert.title.replace('Domain Targeting: ', '');
                const idx = monitoredAssets.domains.indexOf(domain);
                if (idx !== -1) targetId = `domain-${idx}`;
            } else if (alert.title.startsWith('Keyword Mention: ')) {
                const kw = alert.title.replace('Keyword Mention: ', '');
                const idx = monitoredAssets.keywords.indexOf(kw);
                if (idx !== -1) targetId = `keyword-${idx}`;
            } else if (alert.title.startsWith('Workstation Targeted: ')) {
                const ws = alert.title.replace('Workstation Targeted: ', '');
                const idx = monitoredAssets.workstations.indexOf(ws);
                if (idx !== -1) targetId = `ws-dynamic-${idx}`;
            } else if (alert.title.startsWith('Integration Anomaly: ')) {
                const intg = alert.title.replace('Integration Anomaly: ', '');
                targetId = `integration-${intg}`;
            }

            dynamicLinks.push({
                source: alertId,
                target: targetId,
                color: alert.severity === 'critical' ? '#FF3333' : '#f97316',
                isInfected: true
            });
        });

        // Merge base with dynamic
        const allBaseNodes = [...baseNodes, ...dynamicNodes];
        const allBaseLinks = [...baseLinks, ...dynamicLinks];

        let nodes = allBaseNodes.filter(n => {
            if (searchQuery && !n.label.toLowerCase().includes(searchQuery.toLowerCase()) && !n.id.toLowerCase().includes(searchQuery.toLowerCase())) return false;

            if (!showAssets && (n.type === 'Asset' || n.type === 'Subnet')) return false;
            if (!showThreats && (n.type === 'ThreatActor' || n.type === 'Malware' || n.type === 'C2')) return false;
            if (!showDarkWeb && (n.type === 'Domain' || n.type === 'Keyword' || n.type === 'Integration' || n.id === 'breachhq')) return false;
            return true;
        });

        // Subnet expansion logic
        if (!showSafeSubnet) {
            // Collapsed: remove ws01, ws02, ws03 but keep dynamic workstations
            nodes = nodes.filter(n => !['ws01', 'ws02', 'ws03'].includes(n.id));
        } else {
            // Expanded: we remove the subnet node.
            nodes = nodes.filter(n => n.id !== 'ws-subnet');
        }

        const nodeIds = new Set(nodes.map(n => n.id));

        let links = allBaseLinks.filter(l => {
            const sourceId = typeof l.source === 'object' ? (l.source as any).id : l.source;
            const targetId = typeof l.target === 'object' ? (l.target as any).id : l.target;

            if (!showSafeSubnet) {
                // If collapsed, ignore direct links from subnet children but keep dynamic ones
                if (['ws01', 'ws02', 'ws03'].includes(sourceId as string)) return false;
            } else {
                // If expanded, ignore the link from subnet to org
                if (sourceId === 'ws-subnet') return false;
            }

            return nodeIds.has(sourceId as string) && nodeIds.has(targetId as string);
        });

        // Re-map links for expanded subnet
        if (showSafeSubnet) {
            links = links.map(l => {
                const sourceId = typeof l.source === 'object' ? (l.source as any).id : l.source;
                const targetId = typeof l.target === 'object' ? (l.target as any).id : l.target;
                if (['ws01', 'ws02', 'ws03'].includes(sourceId as string)) {
                    return { ...l, target: 'org' }; // Link directly to organization
                }
                return l;
            });
        }

        return { nodes, links };
    }, [showAssets, showThreats, showDarkWeb, showSafeSubnet, searchQuery, monitoredAssets, integrations, threatFeed]);

    // Fast lookup for neighbors to highlight paths
    const neighbors = useMemo(() => {
        const map = new Map<string, Set<string>>();
        graphData.links.forEach(l => {
            const a = typeof l.source === 'object' ? (l.source as any).id : l.source;
            const b = typeof l.target === 'object' ? (l.target as any).id : l.target;
            if (!map.has(a)) map.set(a, new Set());
            if (!map.has(b)) map.set(b, new Set());
            map.get(a)?.add(b);
            map.get(b)?.add(a);
        });
        return map;
    }, [graphData]);

    const handleNodeClick = useCallback((node: GraphNode) => {
        if (node.type === 'Subnet') {
            setShowSafeSubnet(true); // Expand subnet
            return;
        }

        setSelectedNode(node);

        // Center the camera on the clicked node
        if (fgRef.current && node.x && node.y) {
            fgRef.current.centerAt(node.x, node.y, 1000);
            fgRef.current.zoom(1.5, 1000);
        }
    }, [fgRef]);

    const handleClosePanel = () => {
        setSelectedNode(null);
    };

    // Helper to check if a node is part of the threat path of the selected node
    const isThreatPath = useCallback((nodeId: string) => {
        if (!selectedNode) return false;
        if (selectedNode.id === nodeId) return true;
        // Simple direct neighbor check for the subset threat path
        return neighbors.get(selectedNode.id)?.has(nodeId) || false;
    }, [selectedNode, neighbors]);

    const isHoverPath = useCallback((nodeId: string) => {
        if (!hoverNode) return false;
        if (hoverNode.id === nodeId) return true;
        return neighbors.get(hoverNode.id)?.has(nodeId) || false;
    }, [hoverNode, neighbors]);

    // Canvas Draw handlers
    const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
        const label = node.label;
        const fontSize = 12 / globalScale;
        ctx.font = `${fontSize}px Sans-Serif`;

        // Dimming logic
        const isFocused = !hoverNode && !selectedNode;
        const isHoverRelated = hoverNode && isHoverPath(node.id);
        const isSelectedRelated = selectedNode && isThreatPath(node.id);

        let opacity = 1.0;
        if (!isFocused && !isHoverRelated && !isSelectedRelated) {
            opacity = 0.15; // Dim the rest
        }

        ctx.globalAlpha = opacity;

        const textWidth = ctx.measureText(label).width;
        const bckgDimensions = [textWidth, fontSize].map(n => n + fontSize * 0.2); // some padding

        // Draw Ping animation for Critical/Malware nodes
        if ((node.type === 'Malware' || node.type === 'C2' || node.color === '#FF3333') && opacity > 0.5) {
            const time = Date.now();
            const period = 2000;
            const phase = (time % period) / period; // 0 to 1
            const maxRadius = node.val * 6;
            const currentRadius = node.val + (maxRadius - node.val) * phase;

            ctx.beginPath();
            ctx.arc(node.x, node.y, currentRadius, 0, 2 * Math.PI, false);
            ctx.strokeStyle = node.color;
            ctx.lineWidth = 1.5 / globalScale;
            ctx.globalAlpha = opacity * (1 - phase); // Fade out to 0
            ctx.stroke();
            ctx.globalAlpha = opacity; // Reset
        }

        // Draw Node Selection Ring
        if (selectedNode && selectedNode.id === node.id) {
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.val * 2.5, 0, 2 * Math.PI, false);
            ctx.strokeStyle = node.color;
            ctx.lineWidth = 1.5 / globalScale;
            ctx.globalAlpha = opacity * 0.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(node.x, node.y, node.val * 3.5, 0, 2 * Math.PI, false);
            ctx.globalAlpha = opacity * 0.2;
            ctx.stroke();
            ctx.globalAlpha = opacity;
        }

        // Draw Node Body
        ctx.beginPath();
        ctx.fillStyle = node.color;
        ctx.arc(node.x, node.y, node.val, 0, 2 * Math.PI, false);
        ctx.fill();

        // Draw Subnet expanding icon roughly inside if Subnet
        if (node.type === 'Subnet') {
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.arc(node.x, node.y, node.val * 0.6, 0, 2 * Math.PI, false);
            ctx.fill();
            ctx.fillStyle = '#3b82f6';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `bold ${fontSize * 0.8}px Sans-Serif`;
            ctx.fillText('+', node.x, node.y);
        }

        // Draw status icons
        if (opacity > 0.5) {
            const iconSize = 10 / globalScale;
            if (node.isProtected && imgShield && imgShield.complete) {
                ctx.drawImage(imgShield, node.x + node.val - 1, node.y - node.val - iconSize + 1, iconSize, iconSize);
            } else if ((node.type === 'Malware' || node.type === 'C2') && imgBug && imgBug.complete) {
                ctx.drawImage(imgBug, node.x + node.val - 1, node.y - node.val - iconSize + 1, iconSize, iconSize);
            }
        }

        // Label text
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = node.type === 'Organization' ? '#00D1FF' : (node.color === '#FF3333' ? '#FF3333' : 'rgba(255, 255, 255, 0.8)');
        if (node.type === 'Organization') {
            ctx.font = `bold ${fontSize * 1.2}px Sans-Serif`;
        }

        // Label Box for Org
        if (node.type === 'Organization') {
            ctx.fillStyle = 'rgba(0, 209, 255, 0.1)';
            ctx.strokeStyle = '#00D1FF';
            ctx.lineWidth = 0.5 / globalScale;
            ctx.fillRect(node.x - bckgDimensions[0] / 2 - 2, node.y + node.val + 2, bckgDimensions[0] + 4, bckgDimensions[1] + 2);
            ctx.strokeRect(node.x - bckgDimensions[0] / 2 - 2, node.y + node.val + 2, bckgDimensions[0] + 4, bckgDimensions[1] + 2);
        }

        ctx.fillStyle = node.type === 'Organization' ? '#00D1FF' : (node.color === '#FF3333' ? '#FF3333' : 'rgba(255, 255, 255, 0.8)');
        ctx.fillText(label, node.x, node.y + node.val + (node.type === 'Organization' ? fontSize + 2 : fontSize));

        ctx.globalAlpha = 1.0; // Reset
    }, [hoverNode, selectedNode, isHoverPath, isThreatPath]);

    const paintLink = useCallback((link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
        if (!link.isInfected) return;

        const start = link.source;
        const end = link.target;

        if (!start || !start.x || !end || !end.y) return;

        // Dimming logic identical to nodes to match
        const sourceId = typeof start === 'object' ? start.id : start;
        const targetId = typeof end === 'object' ? end.id : end;
        const isFocused = !hoverNode && !selectedNode;
        const isHoverRelated = hoverNode && (sourceId === hoverNode.id || targetId === hoverNode.id);
        const isSelectedRelated = selectedNode && (sourceId === selectedNode.id || targetId === selectedNode.id);

        if (!isFocused && !isHoverRelated && !isSelectedRelated) return; // Completely hide glowing if dimmed

        // Animated neon dashboard lines
        const time = Date.now();
        const dashOffset = (time / 20) % 20;

        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);

        ctx.setLineDash([5, 5]);
        ctx.lineDashOffset = -dashOffset;
        ctx.strokeStyle = '#ef4444'; // Red glowing
        ctx.lineWidth = 2 / globalScale;
        ctx.globalAlpha = 0.8;

        // Bloom effect for glowing lines
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ef4444';

        ctx.stroke();

        // Reset canvas settings
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
    }, [hoverNode, selectedNode]);

    return (
        <div ref={containerRef} className="w-full h-full relative">
            <ForceGraph2D
                ref={fgRef}
                width={containerDimensions.width}
                height={containerDimensions.height}
                graphData={graphData}
                nodeRelSize={6}
                nodeColor={node => (node as GraphNode).color}
                nodeLabel="label"
                onNodeClick={(node) => handleNodeClick(node as GraphNode)}
                onNodeHover={(node) => setHoverNode((node as GraphNode) || null)}
                linkColor={link => {
                    const l = link as GraphLink;
                    const a = typeof l.source === 'object' ? (l.source as any).id : l.source;
                    const b = typeof l.target === 'object' ? (l.target as any).id : l.target;
                    const isFocused = !hoverNode && !selectedNode;
                    const isHoverRelated = (hoverNode && (a === hoverNode.id || b === hoverNode.id));
                    const isSelectedRelated = (selectedNode && (a === selectedNode.id || b === selectedNode.id));

                    if (!isFocused && !isHoverRelated && !isSelectedRelated) {
                        return 'rgba(255, 255, 255, 0.03)';
                    }
                    return l.color || 'rgba(255, 255, 255, 0.2)';
                }}
                linkWidth={link => {
                    const l = link as GraphLink;
                    const a = typeof l.source === 'object' ? (l.source as any).id : l.source;
                    const b = typeof l.target === 'object' ? (l.target as any).id : l.target;
                    const isHoverRelated = (hoverNode && (a === hoverNode.id || b === hoverNode.id));
                    const isSelectedRelated = (selectedNode && (a === selectedNode.id || b === selectedNode.id));

                    return (isHoverRelated || isSelectedRelated) ? 2 : (l.color ? 1.5 : 1);
                }}
                linkDirectionalParticles={link => (link as GraphLink).isInfected ? 4 : 0}
                linkDirectionalParticleSpeed={0.01}
                backgroundColor="#0b0e14"
                nodeCanvasObject={paintNode}
                linkCanvasObject={paintLink}
                linkCanvasObjectMode={() => 'after'}
            />

            {/* Overlay Grid Pattern for cyber aesthetic */}
            <div className="absolute inset-0 pointer-events-none opacity-20" style={{
                backgroundImage: `linear-gradient(to right, #ffffff11 1px, transparent 1px), linear-gradient(to bottom, #ffffff11 1px, transparent 1px)`,
                backgroundSize: '40px 40px'
            }} />

            {/* Left Filter Panel */}
            <div className="absolute top-6 left-6 w-64 bg-card/90 backdrop-blur border border-border/50 rounded-xl p-4 shadow-xl pointer-events-auto">
                <div className="flex items-center gap-2 mb-4 text-sm font-semibold text-foreground">
                    <Layers className="w-4 h-4 text-primary" />
                    Graph Layers
                </div>

                <div className="mb-4 relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search entities..."
                        className="w-full pl-8 pr-8 h-9 text-xs bg-background/50 border-border/50 focus-visible:ring-1 focus-visible:ring-cyan-500/50"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <button
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <label htmlFor="assets" className="flex items-center gap-2 text-sm cursor-pointer">
                            <Monitor className="w-4 h-4 text-blue-500" />
                            Network Assets
                        </label>
                        <Switch id="assets" checked={showAssets} onCheckedChange={setShowAssets} />
                    </div>

                    <div className="flex items-center justify-between">
                        <label htmlFor="subnet" className="flex items-center gap-2 text-sm cursor-pointer">
                            <Server className="w-4 h-4 text-indigo-500" />
                            Expand Subnets
                        </label>
                        <Switch id="subnet" checked={showSafeSubnet} onCheckedChange={setShowSafeSubnet} />
                    </div>

                    <div className="flex items-center justify-between">
                        <label htmlFor="threats" className="flex items-center gap-2 text-sm cursor-pointer">
                            <Target className="w-4 h-4 text-destructive" />
                            Threat Actors & Malware
                        </label>
                        <Switch id="threats" checked={showThreats} onCheckedChange={setShowThreats} />
                    </div>

                    <div className="flex items-center justify-between">
                        <label htmlFor="darkweb" className="flex items-center gap-2 text-sm cursor-pointer">
                            <Layers className="w-4 h-4 text-slate-500" />
                            Watchlists & Integrations
                        </label>
                        <Switch id="darkweb" checked={showDarkWeb} onCheckedChange={setShowDarkWeb} />
                    </div>
                </div>
            </div>

            {/* Side Panel Overlay */}
            {selectedNode && (
                <div className="absolute top-0 right-0 h-full w-[400px] bg-card/95 backdrop-blur-md border-l border-border/50 shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-right-8 duration-300">
                    <NodePanel node={selectedNode} onClose={handleClosePanel} />
                </div>
            )}
        </div>
    );
}
