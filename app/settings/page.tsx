"use client";

import { useState } from "react";
import { useSentinelStore } from "@/store/useSentinelStore";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Globe, Settings2, Shield, Plus, X, Search, Key, Send, Hash, MessageSquare, Github, Share2, Monitor } from "lucide-react";

export default function SettingsPage() {
    const { monitoredAssets, integrations, addDomain, removeDomain, addKeyword, removeKeyword, addWorkstation, removeWorkstation, toggleIntegration } = useSentinelStore();
    const [newDomain, setNewDomain] = useState("");
    const [newKeyword, setNewKeyword] = useState("");
    const [newWorkstation, setNewWorkstation] = useState("");

    const handleAddDomain = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newDomain.trim();
        if (trimmed && !monitoredAssets.domains.includes(trimmed)) {
            addDomain(trimmed);
            setNewDomain("");
        }
    };

    const handleAddKeyword = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newKeyword.trim();
        if (trimmed && !monitoredAssets.keywords.includes(trimmed)) {
            addKeyword(trimmed);
            setNewKeyword("");
        }
    };

    const handleAddWorkstation = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newWorkstation.trim();
        if (trimmed && !monitoredAssets.workstations.includes(trimmed)) {
            addWorkstation(trimmed);
            setNewWorkstation("");
        }
    };

    return (
        <div className="flex flex-col gap-8 w-full max-w-[1200px] mx-auto animate-in fade-in duration-700">
            <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold tracking-tight">System Configuration</h1>
                <p className="text-sm text-muted-foreground">
                    Manage your watchlists and global threat intelligence settings.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="border-border/50 bg-card/50 backdrop-blur">
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="p-2 rounded bg-primary/10 text-primary">
                                <Globe className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-xl">Domain Watchlist</CardTitle>
                        </div>
                        <CardDescription>
                            Monitor specific domains for leaked credentials, lookalike registrations, or mentions in threat actor forums. Supported format: example.com, *.example.com.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <form onSubmit={handleAddDomain} className="flex gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Enter domain (e.g. *.lumina.io)"
                                    className="pl-9 bg-background/50 border-border/50"
                                    value={newDomain}
                                    onChange={(e) => setNewDomain(e.target.value)}
                                />
                            </div>
                            <Button type="submit" disabled={!newDomain.trim()}>
                                <Plus className="w-4 h-4 mr-2" /> Add
                            </Button>
                        </form>

                        <div className="space-y-3">
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Domains</h4>
                            <div className="flex flex-wrap gap-2">
                                {monitoredAssets.domains.map((domain) => (
                                    <Badge key={domain} variant="secondary" className="px-3 py-1.5 text-sm gap-2 pl-3 bg-secondary/50 hover:bg-secondary/80 text-secondary-foreground border border-border/50">
                                        <span className="font-mono">{domain}</span>
                                        <button
                                            onClick={() => removeDomain(domain)}
                                            className="hover:bg-destructive/20 hover:text-destructive p-0.5 rounded transition-colors group"
                                            title={`Remove ${domain}`}
                                        >
                                            <X className="w-3.5 h-3.5 text-muted-foreground group-hover:text-destructive" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                            {monitoredAssets.domains.length === 0 && (
                                <p className="text-sm text-muted-foreground/60 italic">No domains configured.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border/50 bg-card/50 backdrop-blur">
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="p-2 rounded bg-orange-500/10 text-orange-500">
                                <Key className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-xl">Keyword Watchlist</CardTitle>
                        </div>
                        <CardDescription>
                            Track mentions of specific project codenames, API keys, or proprietary terms across OSINT platforms.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <form onSubmit={handleAddKeyword} className="flex gap-2">
                            <div className="relative flex-1">
                                <Settings2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Enter keyword (e.g. SECRET_KEY_2026)"
                                    className="pl-9 bg-background/50 border-border/50 font-mono text-sm"
                                    value={newKeyword}
                                    onChange={(e) => setNewKeyword(e.target.value)}
                                />
                            </div>
                            <Button type="submit" disabled={!newKeyword.trim()} className="bg-orange-600 hover:bg-orange-700 text-white">
                                <Plus className="w-4 h-4 mr-2" /> Add
                            </Button>
                        </form>

                        <div className="space-y-3">
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Keywords</h4>
                            <div className="flex flex-wrap gap-2">
                                {monitoredAssets.keywords.map((keyword) => (
                                    <Badge key={keyword} variant="outline" className="px-3 py-1.5 text-sm gap-2 pl-3 bg-orange-500/10 text-orange-500 border-orange-500/30">
                                        <span className="font-mono">{keyword}</span>
                                        <button
                                            onClick={() => removeKeyword(keyword)}
                                            className="hover:bg-destructive/20 hover:text-destructive p-0.5 rounded transition-colors group"
                                            title={`Remove ${keyword}`}
                                        >
                                            <X className="w-3.5 h-3.5 text-orange-500/70 group-hover:text-destructive" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                            {monitoredAssets.keywords.length === 0 && (
                                <p className="text-sm text-muted-foreground/60 italic">No keywords configured.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-border/50 bg-card/50 backdrop-blur md:col-span-2 lg:col-span-1">
                    <CardHeader className="pb-4">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="p-2 rounded bg-cyan-500/10 text-cyan-500">
                                <Monitor className="w-5 h-5" />
                            </div>
                            <CardTitle className="text-xl">Monitored Workstations</CardTitle>
                        </div>
                        <CardDescription>
                            Specify internal workstations and critical infrastructure to actively monitor for anomalies and inbound targeted threats.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <form onSubmit={handleAddWorkstation} className="flex gap-2">
                            <div className="relative flex-1">
                                <Monitor className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                <Input
                                    placeholder="Enter workstation id (e.g. WKSTN-SEC-01)"
                                    className="pl-9 bg-background/50 border-border/50 font-mono text-sm"
                                    value={newWorkstation}
                                    onChange={(e) => setNewWorkstation(e.target.value)}
                                />
                            </div>
                            <Button type="submit" disabled={!newWorkstation.trim()} className="bg-cyan-600 hover:bg-cyan-700 text-white">
                                <Plus className="w-4 h-4 mr-2" /> Add
                            </Button>
                        </form>

                        <div className="space-y-3">
                            <h4 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Workstations</h4>
                            <div className="flex flex-wrap gap-2">
                                {monitoredAssets.workstations.map((ws) => (
                                    <Badge key={ws} variant="outline" className="px-3 py-1.5 text-sm gap-2 pl-3 bg-cyan-500/10 text-cyan-500 border-cyan-500/30">
                                        <span className="font-mono">{ws}</span>
                                        <button
                                            onClick={() => removeWorkstation(ws)}
                                            className="hover:bg-destructive/20 hover:text-destructive p-0.5 rounded transition-colors group"
                                            title={`Remove ${ws}`}
                                        >
                                            <X className="w-3.5 h-3.5 text-cyan-500/70 group-hover:text-destructive" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                            {monitoredAssets.workstations.length === 0 && (
                                <p className="text-sm text-muted-foreground/60 italic">No workstations configured.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card className="border-border/50 bg-card/50 backdrop-blur max-w-full">
                <CardHeader>
                    <div className="flex items-center gap-2 mb-1">
                        <div className="p-2 rounded bg-indigo-500/10 text-indigo-500">
                            <Share2 className="w-5 h-5" />
                        </div>
                        <CardTitle className="text-xl">Connected Integrations</CardTitle>
                    </div>
                    <CardDescription>
                        Configure external data sources and communication channels for intelligence gathering and alerting.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-blue-500/10 text-blue-500">
                                    <Send className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Telegram</p>
                                    <p className="text-xs text-muted-foreground">Dark web & channels</p>
                                </div>
                            </div>
                            <Switch
                                checked={integrations.telegram}
                                onCheckedChange={(c) => toggleIntegration('telegram', c)}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-emerald-500/10 text-emerald-500">
                                    <MessageSquare className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">WhatsApp</p>
                                    <p className="text-xs text-muted-foreground">Intel gathering</p>
                                </div>
                            </div>
                            <Switch
                                checked={integrations.whatsapp}
                                onCheckedChange={(c) => toggleIntegration('whatsapp', c)}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-purple-500/10 text-purple-500">
                                    <Hash className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">Slack</p>
                                    <p className="text-xs text-muted-foreground">Alert forwarding</p>
                                </div>
                            </div>
                            <Switch
                                checked={integrations.slack}
                                onCheckedChange={(c) => toggleIntegration('slack', c)}
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 rounded-lg bg-background/50 border border-border/50">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-full bg-slate-500/10 text-slate-100">
                                    <Github className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm">GitHub</p>
                                    <p className="text-xs text-muted-foreground">Repo scanning</p>
                                </div>
                            </div>
                            <Switch
                                checked={integrations.github}
                                onCheckedChange={(c) => toggleIntegration('github', c)}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/50 backdrop-blur max-w-full">
                <CardHeader>
                    <CardTitle className="text-sm text-muted-foreground uppercase tracking-widest font-mono flex items-center gap-2">
                        <Shield className="w-4 h-4 text-emerald-500" />
                        System Insights
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        Lumina Sentinel monitors the provided watchlists continuously across 500+ intelligence sources including Dark Web forums, Telegram channels, Git repositories, and public paste bins. Due to our high-density 'Fetch Once' architecture, changes applied here propagate globally immediately and alter metrics in the Executive Command Center in real-time.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
