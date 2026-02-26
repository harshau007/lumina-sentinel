import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, ShieldAlert, Monitor, User, Server, Clock, Target } from "lucide-react";
import { toast } from "sonner";
import { GraphNode } from "./force-graph";

interface NodePanelProps {
    node: GraphNode;
    onClose: () => void;
}

export function NodePanel({ node, onClose }: NodePanelProps) {
    const handleIsolate = () => {
        toast.error("Isolating Host...", {
            description: `${node.label} has been disconnected from the network.`,
            duration: 5000,
            icon: <ShieldAlert className="w-5 h-5 text-destructive" />
        });
    };

    const isThreat = node.type === 'ThreatActor' || node.type === 'Malware' || node.type === 'C2';
    const isAsset = node.type === 'Asset';

    return (
        <div className="flex flex-col h-full animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                        <Badge variant={isThreat ? "destructive" : "default"} className={`${isThreat ? "bg-destructive/20 text-destructive border-destructive/50" : "bg-primary/20 text-primary border-primary/50"} uppercase tracking-wider text-[10px] font-bold`}>
                            {isThreat ? "Critical" : "Active"}
                        </Badge>
                        <Badge variant="outline" className="uppercase tracking-wider text-[10px] font-bold bg-muted/20 text-muted-foreground border-border/50">
                            {node.type}
                        </Badge>
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight">{node.label}</h2>
                    {node.ioc && <div className="text-destructive font-mono text-sm mt-1">IOC: {node.ioc}</div>}
                </div>
                <button onClick={onClose} className="p-1 hover:bg-muted/20 rounded text-muted-foreground transition-colors">
                    <X className="w-5 h-5" />
                </button>
            </div>

            {node.description && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 mb-6 flex gap-3 text-destructive">
                    <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                    <div className="text-sm shadow-sm leading-relaxed">
                        <span className="font-semibold block mb-1">Active Threat Detected</span>
                        {node.description}
                    </div>
                </div>
            )}

            <div className="space-y-6 flex-1">
                <div>
                    <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                        <Monitor className="w-4 h-4 text-primary" />
                        Node Metadata
                    </h3>
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        <div className="p-3 rounded-lg bg-background/50 border border-border/50">
                            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">First Seen</div>
                            <div className="font-mono text-sm">{node.firstSeen || 'Unknown'}</div>
                        </div>
                        <div className="p-3 rounded-lg bg-background/50 border border-border/50">
                            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Last Active</div>
                            <div className="font-mono text-sm">{node.lastActive || 'Unknown'}</div>
                        </div>
                        {node.associatedUser && (
                            <div className="col-span-2 p-3 rounded-lg bg-background/50 border border-border/50">
                                <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">Associated User</div>
                                <div className="flex items-center gap-2 text-sm font-medium">
                                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                                    {node.associatedUser}
                                </div>
                            </div>
                        )}
                        {node.riskScore !== undefined && (
                            <div className="col-span-2 p-3 rounded-lg bg-background/50 border border-border/50">
                                <div className="flex justify-between items-center mb-2">
                                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Risk Score</div>
                                    <div className={`text-xs font-bold ${node.riskScore > 75 ? 'text-destructive' : node.riskScore > 40 ? 'text-orange-500' : 'text-green-500'}`}>
                                        {node.riskScore} / 100
                                    </div>
                                </div>
                                <div className="w-full bg-muted/30 rounded-full h-1.5">
                                    <div className={`h-1.5 rounded-full ${node.riskScore > 75 ? 'bg-destructive' : node.riskScore > 40 ? 'bg-orange-500' : 'bg-green-500'}`} style={{ width: `${node.riskScore}%` }}></div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {node.timeline && node.timeline.length > 0 && (
                    <div className="mb-6">
                        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-primary" />
                            Activity Timeline
                        </h3>
                        <div className="space-y-3 relative before:absolute before:inset-0 before:ml-2 before:h-full before:w-px before:bg-border/50">
                            {node.timeline.map((event, idx) => (
                                <div key={idx} className="relative flex items-start gap-3">
                                    <div className="w-4 h-4 rounded-full border border-primary bg-background shrink-0 mt-1 flex items-center justify-center z-10 ml-[2px]">
                                        <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                                    </div>
                                    <div className="flex-1 p-3 rounded-lg bg-background/50 border border-border/50 shadow-sm">
                                        <div className="font-mono text-xs text-primary mb-1">{event.time}</div>
                                        <div className="text-sm">{event.event}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {node.mitreTechniques && node.mitreTechniques.length > 0 && (
                    <div className="mb-6">
                        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                            <Target className="w-4 h-4 text-primary" />
                            MITRE ATT&CK
                        </h3>
                        <div className="flex flex-wrap gap-2">
                            {node.mitreTechniques.map((tech, idx) => (
                                <Badge key={idx} variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 text-xs font-mono">
                                    {tech}
                                </Badge>
                            ))}
                        </div>
                    </div>
                )}

                {isAsset && node.color === '#FF3333' && (
                    <div>
                        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                            <Server className="w-4 h-4 text-primary" />
                            Related Entities
                        </h3>
                        <div className="space-y-2">
                            <div className="p-3 rounded-lg bg-background/50 border border-border/50 flex justify-between items-center group cursor-pointer hover:border-primary/50 transition-colors">
                                <div className="flex gap-3 items-center">
                                    <div className="p-1.5 rounded bg-muted/20">
                                        <Server className="w-4 h-4 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium">c2-server-alpha.xyz</div>
                                        <div className="text-xs text-muted-foreground">Command & Control</div>
                                    </div>
                                </div>
                            </div>
                            <div className="p-3 rounded-lg bg-background/50 border border-border/50 flex justify-between items-center group cursor-pointer hover:border-primary/50 transition-colors">
                                <div className="flex gap-3 items-center">
                                    <div className="p-1.5 rounded bg-muted/20">
                                        <Server className="w-4 h-4 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium">invoice_scan_04.pdf</div>
                                        <div className="text-xs text-muted-foreground">Dropper Payload</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Action Footer */}
            <div className="pt-6 mt-auto border-t border-border/50 flex gap-3">
                <Button variant="outline" className="flex-1 border-border/50 bg-background/50 hover:bg-muted/20" onClick={onClose}>
                    Ignore
                </Button>
                {isAsset ? (
                    <Button onClick={handleIsolate} className="flex-1 bg-[#00D1FF] hover:bg-[#00D1FF]/90 text-background font-semibold gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        Isolate Host
                    </Button>
                ) : (
                    <Button className="flex-1 bg-[#FF3333] hover:bg-[#FF3333]/90 text-white font-semibold gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        Block IOCs
                    </Button>
                )}
            </div>
        </div>
    );
}
