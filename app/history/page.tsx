"use client";

import { useSentinelStore } from "@/store/useSentinelStore";
import { useState, useMemo } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ShieldAlert, AlertTriangle, Info, ArrowLeft, Filter, CalendarDays, Server } from "lucide-react";
import Link from "next/link";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { ThreatLog } from "@/lib/mock-data";

export default function HistoryPage() {
    const { threatFeed } = useSentinelStore();
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
    const [selectedLog, setSelectedLog] = useState<ThreatLog | null>(null);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 20;

    const filteredData = useMemo(() => {
        return threatFeed.filter((log) => {
            const matchesSearch =
                log.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                log.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
                log.description.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesSeverity = selectedSeverity === "all" || log.severity === selectedSeverity;
            return matchesSearch && matchesSeverity;
        });
    }, [threatFeed, searchTerm, selectedSeverity]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case "critical":
                return <ShieldAlert className="w-4 h-4 text-destructive" />;
            case "high":
                return <AlertTriangle className="w-4 h-4 text-orange-500" />;
            case "medium":
                return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
            default:
                return <Info className="w-4 h-4 text-primary" />;
        }
    };

    const getSeverityBadge = (severity: string) => {
        switch (severity) {
            case "critical":
                return <Badge variant="destructive" className="uppercase tracking-wider text-[10px]">Critical</Badge>;
            case "high":
                return <Badge className="bg-orange-500 hover:bg-orange-600 text-white uppercase tracking-wider text-[10px]">High</Badge>;
            case "medium":
                return <Badge variant="outline" className="text-yellow-500 border-yellow-500/50 uppercase tracking-wider text-[10px]">Medium</Badge>;
            default:
                return <Badge variant="outline" className="text-primary border-primary/50 uppercase tracking-wider text-[10px]">Low</Badge>;
        }
    };

    return (
        <div className="flex flex-col gap-6 w-full max-w-[1600px] mx-auto animate-in fade-in duration-700">
            <div className="flex items-center gap-4">
                <Button variant="outline" size="icon" asChild className="h-10 w-10 shrink-0">
                    <Link href="/">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                </Button>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Intelligence History</h1>
                    <p className="text-muted-foreground text-sm tracking-wide">Comprehensive chronological record of all intercepted threat signals.</p>
                </div>
            </div>

            <Card className="border-border/50 bg-card/50 backdrop-blur">
                <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4">
                    <CardTitle className="text-xl font-bold hidden sm:block">Archive Records</CardTitle>
                    <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                        <div className="relative w-full sm:w-64">
                            <Filter className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                type="text"
                                placeholder="Filter source or keyword..."
                                className="pl-9 w-full bg-background/50"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setCurrentPage(1);
                                }}
                            />
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                            {['all', 'critical', 'high', 'medium', 'low'].map((sev) => (
                                <Button
                                    key={sev}
                                    variant={selectedSeverity === sev ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => {
                                        setSelectedSeverity(sev);
                                        setCurrentPage(1);
                                    }}
                                    className={`capitalize shrink-0 ${selectedSeverity === sev ? '' : 'bg-background/50 hover:bg-background/80'}`}
                                >
                                    {sev}
                                </Button>
                            ))}
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border border-border/50 overflow-hidden bg-background/30">
                        <div className="grid grid-cols-12 gap-4 p-4 text-sm font-medium text-muted-foreground border-b border-border/50 bg-muted/20">
                            <div className="col-span-3 sm:col-span-2 md:col-span-2 xl:col-span-2">Time</div>
                            <div className="col-span-3 sm:col-span-2 md:col-span-1 xl:col-span-1 text-center">Severity</div>
                            <div className="hidden md:block md:col-span-3 xl:col-span-2 truncate">Source</div>
                            <div className="col-span-6 sm:col-span-8 md:col-span-6 xl:col-span-7">Title & Description</div>
                        </div>

                        <div className="divide-y divide-border/50">
                            {paginatedData.length === 0 ? (
                                <div className="p-8 text-center text-muted-foreground">
                                    No records match the current filters.
                                </div>
                            ) : (
                                paginatedData.map((log) => (
                                    <div
                                        key={log.id}
                                        onClick={() => setSelectedLog(log)}
                                        className="grid grid-cols-12 gap-4 p-4 text-sm hover:bg-muted/10 items-start cursor-pointer transition-colors group"
                                    >
                                        <div className="col-span-3 sm:col-span-2 md:col-span-2 xl:col-span-2 text-xs font-mono text-muted-foreground group-hover:text-primary transition-colors">
                                            {format(new Date(log.timestamp), "MMM dd, HH:mm:ss")}
                                        </div>
                                        <div className="col-span-3 sm:col-span-2 md:col-span-1 xl:col-span-1 flex justify-center">
                                            {getSeverityBadge(log.severity)}
                                        </div>
                                        <div className="hidden md:flex md:col-span-3 xl:col-span-2 text-muted-foreground/80 truncate items-center gap-1.5 text-xs">
                                            <Server className="w-3.5 h-3.5 shrink-0" />
                                            <span className="truncate">{log.source}</span>
                                        </div>
                                        <div className="col-span-6 sm:col-span-8 md:col-span-6 xl:col-span-7 mt-[-2px]">
                                            <div className="font-semibold text-foreground flex items-center gap-2">
                                                {log.title}
                                            </div>
                                            <div className="text-muted-foreground/70 text-xs mt-1 line-clamp-1 group-hover:line-clamp-none transition-all">
                                                {log.description}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                        {totalPages > 1 && (
                            <div className="flex items-center justify-between p-4 border-t border-border/50 bg-muted/10">
                                <span className="text-xs text-muted-foreground">
                                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} entries
                                </span>
                                <div className="flex items-center gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={currentPage === 1}
                                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={currentPage === totalPages}
                                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                    >
                                        Next
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            <Sheet open={!!selectedLog} onOpenChange={(open) => !open && setSelectedLog(null)}>
                <SheetContent className="sm:max-w-[500px] md:max-w-[600px] border-l border-border/50 bg-background/95 backdrop-blur overflow-y-auto">
                    {selectedLog && (
                        <>
                            <SheetHeader className="text-left pb-6 border-b border-border/50">
                                <div className="flex items-center gap-3 mb-2">
                                    {getSeverityIcon(selectedLog.severity)}
                                    {getSeverityBadge(selectedLog.severity)}
                                    <Badge variant="outline" className="font-mono text-[10px] tracking-wider text-muted-foreground">
                                        ID: {selectedLog.id.split('-').slice(0, 2).join('-')}
                                    </Badge>
                                </div>
                                <SheetTitle className="text-xl sm:text-2xl">{selectedLog.title}</SheetTitle>
                                <SheetDescription className="flex items-center gap-4 pt-2">
                                    <span className="flex items-center gap-1.5">
                                        <CalendarDays className="w-4 h-4" />
                                        {format(new Date(selectedLog.timestamp), "MMM dd, yyyy HH:mm:ss")}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <Server className="w-4 h-4" />
                                        {selectedLog.source}
                                    </span>
                                </SheetDescription>
                            </SheetHeader>

                            <div className="py-6 space-y-6 p-3">
                                <div>
                                    <h3 className="text-sm font-mono text-primary tracking-wider uppercase mb-3 border-b border-primary/20 pb-1 w-fit">Raw Intelligence Snippet</h3>
                                    <div className="bg-muted/30 p-4 rounded-lg font-mono text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap border border-border/50">
                                        INTERCEPT_NODE: {selectedLog.source.toUpperCase().replace(/\s/g, '_')}_RELAY
                                        {'\n'}TIMESTAMP_UTC: {new Date(selectedLog.timestamp).toISOString()}
                                        {'\n'}SEVERITY_CLASS: {selectedLog.severity.toUpperCase()}
                                        {'\n'}----------------------------------------
                                        {'\n'}PAYLOAD_DECODE:
                                        {'\n'}{selectedLog.description}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-sm font-mono text-emerald-500 tracking-wider uppercase mb-3 border-b border-emerald-500/20 pb-1 w-fit">Mitigation Steps</h3>
                                    <div className="bg-emerald-500/5 border border-emerald-500/20 p-4 rounded-lg">
                                        <ul className="space-y-3 text-sm text-foreground/80 list-disc list-inside">
                                            {selectedLog.severity === 'critical' || selectedLog.severity === 'high' ? (
                                                <>
                                                    <li>Initiate immediate IP range block for suspected origin nodes.</li>
                                                    <li>Correlate IOCs against SIEM logs for the past 72 hours.</li>
                                                    <li>Alert SOC Level 2 on-call for manual verification.</li>
                                                    <li>Prepare CISO briefing if multi-vector attack is confirmed.</li>
                                                </>
                                            ) : (
                                                <>
                                                    <li>Add indicators to low-priority watchlist.</li>
                                                    <li>Correlate with existing vulnerability scans.</li>
                                                    <li>No immediate active blocking required; monitor for escalation.</li>
                                                </>
                                            )}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
}
