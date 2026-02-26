"use client";

import { useSentinelStore } from "@/store/useSentinelStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, ShieldAlert, AlertTriangle, Send, VenetianMask, FileText, Github, Globe } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { SourceType } from "@/lib/mock-data";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function RecentAlerts() {
    const { threatFeed, removeThreatLog } = useSentinelStore();

    // Only show critical and high alerts in this section
    const activeAlerts = threatFeed.filter(t => t.severity === "critical" || t.severity === "high").slice(0, 5);

    const handleAcknowledge = (id: string, title: string) => {
        removeThreatLog(id);
        toast.success("Threat Acknowledged", {
            description: `Alert "${title}" has been acknowledged and removed from active view.`,
        });
    };

    const getSourceIcon = (type: SourceType) => {
        switch (type) {
            case "Telegram": return <Send className="w-3.5 h-3.5 text-blue-400 drop-shadow-[0_0_5px_rgba(96,165,250,0.8)]" />;
            case "DarkWeb": return <VenetianMask className="w-3.5 h-3.5 text-purple-500 drop-shadow-[0_0_5px_rgba(168,85,247,0.8)]" />;
            case "Pastebin": return <FileText className="w-3.5 h-3.5 text-yellow-500 drop-shadow-[0_0_5px_rgba(234,179,8,0.8)]" />;
            case "GitHub": return <Github className="w-3.5 h-3.5 text-slate-300 drop-shadow-[0_0_5px_rgba(203,213,225,0.8)]" />;
            default: return <Globe className="w-3.5 h-3.5 text-emerald-500 drop-shadow-[0_0_5px_rgba(16,185,129,0.8)]" />;
        }
    };

    return (
        <TooltipProvider>
            <Card className="col-span-1 md:col-span-2 lg:col-span-2 border-border/50 bg-card/50 backdrop-blur">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-xl font-bold">Recent High-Priority Alerts</CardTitle>
                    <Button variant="link" className="text-primary h-auto p-0 font-bold uppercase tracking-wider text-xs" asChild>
                        <Link href="/history">View All History</Link>
                    </Button>
                </CardHeader>
                <CardContent className="grid gap-4 mt-4">
                    {activeAlerts.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                            No active high-priority alerts. System optimal.
                        </div>
                    ) : (
                        activeAlerts.map((alert) => (
                            <div key={alert.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50 gap-4 group hover:border-primary/50 transition-colors">
                                <div className="flex items-start gap-4 flex-1">
                                    <div className={`p-2 rounded-full mt-1 shrink-0 ${alert.severity === "critical" ? "bg-destructive/20 text-destructive" : "bg-orange-500/20 text-orange-500"
                                        }`}>
                                        {alert.severity === "critical" ? <ShieldAlert className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <p className="font-semibold">{alert.title}</p>
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${alert.severity === "critical" ? "bg-destructive text-destructive-foreground" : "bg-orange-500 text-white"
                                                }`}>
                                                {alert.severity}
                                            </span>
                                        </div>
                                        <p className="text-sm text-muted-foreground/80 leading-relaxed max-w-[800px]">
                                            {alert.description}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 border-t sm:border-t-0 sm:border-l border-border/50 pt-4 sm:pt-0 sm:pl-4 shrink-0">
                                    <div className="text-right">
                                        <p className="text-xs text-muted-foreground tabular-nums">
                                            {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                                        </p>
                                        <div className="flex items-center justify-end gap-1 mt-1">
                                            <Tooltip>
                                                <TooltipTrigger asChild>
                                                    <div className="p-1 rounded bg-background/50 border border-border/50 inline-flex">
                                                        {getSourceIcon(alert.sourceType)}
                                                    </div>
                                                </TooltipTrigger>
                                                <TooltipContent side="top" className="text-xs font-mono">
                                                    {alert.sourceType} ({alert.source})
                                                </TooltipContent>
                                            </Tooltip>
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-8 gap-2 border-primary/20 hover:bg-primary/10 hover:text-primary transition-all"
                                        onClick={() => handleAcknowledge(alert.id, alert.title)}
                                    >
                                        <Check className="w-4 h-4" />
                                        Acknowledge
                                    </Button>
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>
        </TooltipProvider>
    );
}
