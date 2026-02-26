"use client";

import { useSentinelStore, selectThreatsPerHour } from "@/store/useSentinelStore";
import { KPICard } from "@/components/kpi-card";
import { OsintFeed } from "@/components/osint-feed";
import { RecentAlerts } from "@/components/recent-alerts";
import { Shield, Activity, Users, Globe, ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Area, AreaChart, Tooltip } from "recharts";
import { ChartContainer } from "@/components/ui/chart";

export default function DashboardPage() {
  const { riskScore, threatFeed, leakedCredentials, monitoredAssets } = useSentinelStore();

  // Calculate metrics
  const activeSignals = threatFeed.filter(t => t.status !== 'Resolved').length;
  const vulnerableIdentities = leakedCredentials.filter(c => c.passwordPwned).length;
  const monitoredDomains = monitoredAssets.domains.length;
  const monitoredKeywords = monitoredAssets.keywords.length;

  return (
    <div className="flex flex-col gap-6 w-full max-w-[1600px] mx-auto animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Executive Command Center</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-sm font-mono tracking-wider text-muted-foreground uppercase">Live Feed Active</span>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/50 border border-border/50 text-sm font-mono tracking-wider text-emerald-500 uppercase">
          <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          System Optimal
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Organizational Risk Score"
          value={
            <div className="relative w-24 h-24 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle cx="48" cy="48" r="40" fill="none" className="stroke-muted/20" strokeWidth="8" />
                <circle
                  cx="48"
                  cy="48"
                  r="40"
                  fill="none"
                  className={`${riskScore > 70 ? 'stroke-destructive' : riskScore > 40 ? 'stroke-orange-500' : 'stroke-emerald-500'}`}
                  strokeWidth="8"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * riskScore) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-3xl font-bold">{riskScore}</span>
            </div>
          }
          subtitle={
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center text-destructive">
                <ArrowUpRight className="w-4 h-4 mr-1" />
                12% vs last 30 days
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider bg-destructive/20 text-destructive border border-destructive/50">
                Critical
              </span>
            </div>
          }
          icon={<Shield className="w-6 h-6" />}
        />

        <KPICard
          title="Active Signals"
          value={activeSignals.toLocaleString()}
          trend={{ value: "-5%", isPositive: true }}
          subtitle={
            <div className="flex items-end gap-1 h-12 mt-4 opacity-70">
              {[40, 60, 45, 80, 50, 90, 70, 40].map((h, i) => (
                <div key={i} className="flex-1 bg-primary/60 rounded-t-sm" style={{ height: `${h}%` }} />
              ))}
            </div>
          }
          icon={<Activity className="w-6 h-6" />}
        />

        <KPICard
          title="Vulnerable Identities"
          value={vulnerableIdentities.toLocaleString()}
          trend={{ value: "+2.5%", isPositive: false }}
          subtitle={
            <div>
              <div className="h-1.5 w-full bg-muted/30 rounded-full mt-4 mb-2 overflow-hidden">
                <div className="h-full bg-orange-500 rounded-full" style={{ width: '65%' }} />
              </div>
              <span>65% Require MFA Reset</span>
            </div>
          }
          icon={<Users className="w-6 h-6" />}
        />

        <KPICard
          title="Monitored Assets"
          value={monitoredDomains + monitoredKeywords}
          trend={{ value: "+0%", isPositive: true }}
          subtitle={
            <div className="flex gap-2 mt-4">
              <div className="flex-1 p-2 rounded bg-background/50 border border-border/50 text-center">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Domains</div>
                <div className="font-mono text-lg">{monitoredDomains}</div>
              </div>
              <div className="flex-1 p-2 rounded bg-background/50 border border-border/50 text-center">
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Keywords</div>
                <div className="font-mono text-lg">{monitoredKeywords}</div>
              </div>
            </div>
          }
          icon={<Globe className="w-6 h-6" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <OsintFeed />

        <Card className="col-span-1 lg:col-span-2 border-border/50 bg-card/50 backdrop-blur flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardTitle className="text-sm font-medium text-muted-foreground tracking-wide">Threat Velocity Trend</CardTitle>
              <div className="text-2xl font-bold tracking-tight mt-1">High Velocity</div>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-destructive/10 text-destructive border border-destructive/30 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
              Elevated
            </span>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-end min-h-[300px] relative p-6">
            <div className="absolute inset-x-6 top-6 bottom-12 opacity-90 z-10">
              <ChartContainer
                config={{
                  threats: {
                    label: "Threats per Hour",
                    color: "#06b6d4", // Cyan-500 equivalent, much brighter
                  },
                }}
                className="h-full w-full"
              >
                <AreaChart
                  data={selectThreatsPerHour({ threatFeed } as any)}
                  margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="fillThreats" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="rounded-lg border border-cyan-500/20 bg-background/95 backdrop-blur p-2 shadow-lg">
                            <div className="flex flex-col gap-1">
                              <span className="text-xs uppercase text-muted-foreground">
                                {payload[0].payload.time}
                              </span>
                              <span className="font-bold text-cyan-400">
                                {payload[0].value} threats
                              </span>
                            </div>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#06b6d4"
                    fill="url(#fillThreats)"
                    strokeWidth={3} // Make the line thicker
                    activeDot={{ r: 6, fill: "#22d3ee", stroke: "#083344", strokeWidth: 2 }} // cyan-400 dot with dark border
                  />
                </AreaChart>
              </ChartContainer>
            </div>

            {/* Grid Lines */}
            <div className="absolute inset-0 p-6 flex items-end opacity-20 pointer-events-none">
              <div className="absolute bottom-12 inset-x-6 border-b border-dashed border-border/50" />
              <div className="absolute bottom-24 inset-x-6 border-b border-dashed border-border/50" />
              <div className="absolute bottom-36 inset-x-6 border-b border-dashed border-border/50" />
            </div>

            <div className="flex justify-between text-xs text-muted-foreground font-mono mt-auto relative z-20 w-full pt-4 border-t border-border/50">
              {(() => {
                const now = new Date();
                const times = [];
                for (let i = 24; i >= 0; i -= 6) {
                  const d = new Date(now.getTime() - i * 60 * 60 * 1000);
                  times.push(i === 0 ? "NOW" : d.getHours().toString().padStart(2, '0') + ':00');
                }
                return times.map((t, idx) => <span key={idx}>{t}</span>);
              })()}
            </div>
          </CardContent>
        </Card>
      </div>

      <RecentAlerts />
    </div>
  );
}
