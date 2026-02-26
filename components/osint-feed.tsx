"use client";

import { useSentinelStore } from "@/store/useSentinelStore";
import { useEffect } from "react";
import { generateThreats } from "@/lib/mock-data";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Terminal, ShieldAlert, Send, VenetianMask, FileText, Github, Globe } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { SourceType } from "@/lib/mock-data";

export function OsintFeed() {
  const { threatFeed, addThreatLog, monitoredAssets, integrations } = useSentinelStore();

  useEffect(() => {
    const interval = setInterval(() => {
      const newLog = generateThreats(1, false, { ...monitoredAssets, integrations })[0];
      addThreatLog(newLog);

      if (newLog.severity === "critical" || newLog.severity === "high") {
        toast.info("New High-Priority Threat Detected", {
          description: newLog.title,
          icon: <ShieldAlert className="text-destructive h-5 w-5" />,
        });
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [addThreatLog]);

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
      <Card className="col-span-1 md:col-span-2 lg:col-span-1 border-border/50 bg-card/50 backdrop-blur">
        <CardHeader className="flex flex-row items-center gap-2 pb-2">
          <Terminal className="w-5 h-5 text-primary" />
          <CardTitle className="text-sm font-mono tracking-wider text-muted-foreground uppercase flex-1">
            LIVE_OSINT_THREAT_FEED
          </CardTitle>
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-pulse" />
            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-pulse delay-75" />
            <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-pulse delay-150" />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="h-[300px] overflow-hidden relative font-mono text-xs">
            <div className="absolute inset-0 flex flex-col justify-end p-4 pb-2">
              <div className="flex flex-col gap-2 overflow-y-auto w-full no-scrollbar mask-image-b pb-2 pt-2" style={{ WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 15%)' }}>
                {[...threatFeed].slice(0, 50).map((log, index) => {
                  const isLatest = index === 0;
                  return (
                    <div
                      key={log.id}
                      className={`flex flex-col sm:flex-row gap-2 sm:gap-3 items-start animate-in fade-in slide-in-from-bottom-2 duration-500 rounded p-2 transition-colors ${isLatest ? 'bg-cyan-500/10 border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'border border-transparent'}`}
                    >
                      <div className="flex flex-row sm:flex-col items-center sm:items-start gap-2 sm:gap-1 shrink-0 mt-0.5 w-full sm:w-auto justify-between sm:justify-start">
                        <div className="flex items-center gap-1.5">
                          {isLatest && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_5px_rgba(6,182,212,0.8)]" />}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="p-1 rounded bg-background/50 border border-border/50">
                                {getSourceIcon(log.sourceType)}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="right" className="text-xs font-mono">
                              {log.sourceType} ({log.source})
                            </TooltipContent>
                          </Tooltip>
                          <span className="text-muted-foreground/60 whitespace-nowrap text-[10px] leading-none">
                            [{new Date(log.timestamp).toLocaleTimeString([], { hour12: false })}]
                          </span>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 w-full">
                        <span
                          className={`font-bold mt-0.5 shrink-0 ${log.severity === "critical"
                            ? "text-destructive"
                            : log.severity === "high"
                              ? "text-orange-500"
                              : log.severity === "medium"
                                ? "text-yellow-500"
                                : "text-primary"
                            }`}
                        >
                          {log.severity === "critical" ? "CRIT " : log.severity === "high" ? "ALERT" : log.severity === "medium" ? "WARN " : "INFO "}
                        </span>
                        <span className="text-muted-foreground leading-relaxed break-words mt-0.5">
                          {log.description}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
