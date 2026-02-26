"use client";

import { ColumnDef } from "@tanstack/react-table";
import { LeakedCredential } from "@/lib/mock-data";
import { format } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ShieldAlert, Globe, Server, AlertTriangle, FileText, Smartphone } from "lucide-react";

export const columns: ColumnDef<LeakedCredential>[] = [
    {
        accessorKey: "email",
        header: "Identity Affected",
        cell: ({ row }) => {
            const email = row.getValue("email") as string;
            const initials = email.substring(0, 2).toUpperCase();
            const domain = row.original.domain;

            return (
                <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 bg-primary/10">
                        <AvatarFallback className="bg-primary/20 text-primary font-bold">{initials}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                        <span className="font-medium text-sm">{email}</span>
                        <span className="text-xs text-muted-foreground">{domain}</span>
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: "source",
        header: "Breach Source",
        cell: ({ row }) => {
            const source = row.getValue("source") as string;
            const getIcon = () => {
                if (source.includes("Web") || source.includes("Archive")) return <Globe className="w-4 h-4 text-emerald-500" />;
                if (source.includes("Dump") || source.includes("Pastebin")) return <FileText className="w-4 h-4 text-destructive" />;
                if (source.includes("Leak")) return <AlertTriangle className="w-4 h-4 text-orange-500" />;
                return <Server className="w-4 h-4 text-primary" />;
            };

            return (
                <div className="flex items-center gap-2">
                    {getIcon()}
                    <span className="text-sm">{source}</span>
                </div>
            );
        },
    },
    {
        id: "dataClasses",
        header: "Data Classes",
        cell: ({ row }) => {
            const hasPassword = row.original.passwordPwned;
            // Generate some random plausible data classes based on the ID to keep it consistent
            const numid = parseInt(row.original.id.split('-')[1]);
            const hasPhone = numid % 2 === 0;
            const hasIP = numid % 3 === 0;
            const hasPII = numid % 5 === 0;

            return (
                <div className="flex flex-wrap gap-1">
                    {hasPassword && <Badge variant="destructive" className="bg-destructive/20 text-destructive border-destructive/50 hover:bg-destructive/30 text-[10px]">Password</Badge>}
                    {hasPhone && <Badge variant="outline" className="text-[10px] bg-background/50 border-border/50 text-muted-foreground flex items-center gap-1"><Smartphone className="w-3 h-3" /> Phone</Badge>}
                    {hasIP && <Badge variant="outline" className="text-[10px] bg-background/50 border-border/50 text-muted-foreground">IP Addr</Badge>}
                    {hasPII && <Badge variant="outline" className="text-[10px] bg-background/50 border-border/50 text-muted-foreground">PII</Badge>}
                </div>
            );
        },
    },
    {
        accessorKey: "dateLeaked",
        header: "First Seen",
        cell: ({ row }) => {
            const dateStr = row.getValue("dateLeaked") as string;
            return (
                <div className="text-sm text-muted-foreground">
                    {format(new Date(dateStr), "MMM dd, yyyy")} <span className="text-xs opacity-50 ml-1">{format(new Date(dateStr), "HH:mm 'UTC'")}</span>
                </div>
            );
        },
    },
    {
        id: "riskLevel",
        header: "Risk Level",
        cell: ({ row }) => {
            const hasPassword = row.original.passwordPwned;
            // Basic risk calc
            const numid = parseInt(row.original.id.split('-')[1]);
            const risk = hasPassword ? (numid % 2 === 0 ? "CRITICAL" : "HIGH") : "MEDIUM";

            const colors = {
                "CRITICAL": "bg-destructive/20 text-destructive border-destructive/50",
                "HIGH": "bg-orange-500/20 text-orange-500 border-orange-500/50",
                "MEDIUM": "bg-primary/20 text-primary border-primary/50",
            };

            return (
                <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase border ${colors[risk as keyof typeof colors]}`}>
                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${risk === "CRITICAL" ? "bg-destructive animate-pulse" : risk === "HIGH" ? "bg-orange-500" : "bg-primary"}`} />
                    {risk}
                </div>
            );
        },
    },
];
