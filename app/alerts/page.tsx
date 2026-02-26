"use client";

import { useSentinelStore } from "@/store/useSentinelStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShieldAlert, AlertTriangle, Eye, Activity, ShieldCheck, Clock, Settings, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
    DropdownMenuCheckboxItem,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { ThreatLog, AlertStatus, SourceType, Severity } from "@/lib/mock-data";
import { useState } from "react";

export default function AlertsPage() {
    const { threatFeed, updateThreatStatus } = useSentinelStore();
    const [statusFilter, setStatusFilter] = useState<AlertStatus[]>(["Open", "In-Progress"]);
    const [severityFilter, setSeverityFilter] = useState<Severity[]>(["critical", "high", "medium", "low"]);
    const [sourceFilter, setSourceFilter] = useState<SourceType[]>(["Telegram", "DarkWeb", "Pastebin", "GitHub", "Other"]);

    const filteredFeed = threatFeed.filter((alert) => {
        if (!statusFilter.includes(alert.status)) return false;
        if (!severityFilter.includes(alert.severity)) return false;
        if (!sourceFilter.includes(alert.sourceType)) return false;
        return true;
    });

    const toggleFilter = <T extends string>(filter: T[], setFilter: (f: T[]) => void, value: T) => {
        if (filter.includes(value)) {
            setFilter(filter.filter(item => item !== value));
        } else {
            setFilter([...filter, value]);
        }
    };

    const handleStatusChange = (alert: ThreatLog, newStatus: AlertStatus) => {
        updateThreatStatus(alert.id, newStatus);

        if (newStatus === "Resolved") {
            toast.success("Alert Resolved", {
                description: `Threat ID: ${alert.id.slice(0, 12)}... moved to archives.`,
                icon: <ShieldCheck className="w-5 h-5 text-emerald-500" />
            });
        } else {
            toast.info(`Alert marked as ${newStatus}`, {
                description: alert.title,
            });
        }
    };

    return (
        <div className="flex flex-col gap-6 w-full max-w-[1600px] mx-auto animate-in fade-in duration-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Alerts Management</h1>
                    <p className="text-sm text-muted-foreground mt-2">
                        High-density view of all tracked threats and anomalies.
                    </p>
                </div>
            </div>

            <Card className="border-border/50 bg-card/50 backdrop-blur">
                <CardHeader className="flex flex-row items-center justify-between pb-2 bg-muted/20 border-b border-border/50">
                    <CardTitle className="text-sm font-medium tracking-wide flex items-center gap-2">
                        <Activity className="w-4 h-4 text-primary" />
                        GLOBAL_THREAT_SIGNALS
                    </CardTitle>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="sm" className="h-8 gap-2 border-border/50">
                                <Settings2 className="w-4 h-4" />
                                Configure Filters
                                {(statusFilter.length < 3 || severityFilter.length < 4 || sourceFilter.length < 5) && (
                                    <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px] rounded-sm">Active</Badge>
                                )}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[200px]">
                            <DropdownMenuLabel>Status</DropdownMenuLabel>
                            {(["Open", "In-Progress", "Resolved"] as AlertStatus[]).map(status => (
                                <DropdownMenuCheckboxItem
                                    key={status}
                                    checked={statusFilter.includes(status)}
                                    onCheckedChange={() => toggleFilter(statusFilter, setStatusFilter, status)}
                                >
                                    {status}
                                </DropdownMenuCheckboxItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Severity</DropdownMenuLabel>
                            {(["critical", "high", "medium", "low"] as Severity[]).map(sev => (
                                <DropdownMenuCheckboxItem
                                    key={sev}
                                    checked={severityFilter.includes(sev)}
                                    onCheckedChange={() => toggleFilter(severityFilter, setSeverityFilter, sev)}
                                    className="capitalize"
                                >
                                    {sev}
                                </DropdownMenuCheckboxItem>
                            ))}
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Source Type</DropdownMenuLabel>
                            {(["Telegram", "DarkWeb", "Pastebin", "GitHub", "Other"] as SourceType[]).map(source => (
                                <DropdownMenuCheckboxItem
                                    key={source}
                                    checked={sourceFilter.includes(source)}
                                    onCheckedChange={() => toggleFilter(sourceFilter, setSourceFilter, source)}
                                >
                                    {source}
                                </DropdownMenuCheckboxItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </CardHeader>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-muted/10">
                            <TableRow className="hover:bg-transparent px-4">
                                <TableHead className="w-[100px] text-xs">Severity</TableHead>
                                <TableHead className="w-[150px] text-xs">Time Detected</TableHead>
                                <TableHead className="text-xs">Intelligence Summary</TableHead>
                                <TableHead className="w-[140px] text-xs">Source</TableHead>
                                <TableHead className="w-[140px] text-xs text-right">Status</TableHead>
                                <TableHead className="w-[80px] text-xs text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredFeed.map((alert) => {
                                const isResolved = alert.status === "Resolved";
                                return (
                                    <TableRow
                                        key={alert.id}
                                        className={`group transition-opacity ${isResolved ? "opacity-40 bg-muted/5 hover:opacity-100" : ""}`}
                                    >
                                        <TableCell className="font-medium">
                                            <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${alert.severity === "critical" ? "bg-destructive/20 text-destructive border border-destructive/30" :
                                                alert.severity === "high" ? "bg-orange-500/20 text-orange-500 border border-orange-500/30" :
                                                    alert.severity === "medium" ? "bg-yellow-500/20 text-yellow-500 border border-yellow-500/30" :
                                                        "bg-primary/20 text-primary border border-primary/30"
                                                }`}>
                                                {alert.severity === "critical" && <ShieldAlert className="w-3 h-3" />}
                                                {alert.severity === "high" && <AlertTriangle className="w-3 h-3" />}
                                                {alert.severity === "medium" && <AlertTriangle className="w-3 h-3" />}
                                                {alert.severity === "low" && <Eye className="w-3 h-3" />}
                                                {alert.severity}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="w-3 h-3" />
                                                {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col gap-1 max-w-[600px]">
                                                <span className="font-semibold text-sm truncate">{alert.title}</span>
                                                <span className="text-xs text-muted-foreground/80 truncate">{alert.description}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                                            {alert.source}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Badge variant={isResolved ? "outline" : alert.status === "In-Progress" ? "secondary" : "default"} className={`text-[10px] uppercase font-bold tracking-wider ${alert.status === "Open" ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-none" : ""}`}>
                                                {alert.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Settings className="w-4 h-4 text-muted-foreground" />
                                                        <span className="sr-only">Open menu</span>
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="w-[160px]">
                                                    <DropdownMenuItem onClick={() => handleStatusChange(alert, "Open")}>
                                                        Mark as Open
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusChange(alert, "In-Progress")}>
                                                        Mark as In-Progress
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        onClick={() => handleStatusChange(alert, "Resolved")}
                                                        className="text-emerald-500 focus:text-emerald-500 font-medium"
                                                    >
                                                        <ShieldCheck className="w-4 h-4 mr-2" />
                                                        Resolve Alert
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
