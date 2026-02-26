import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface KPICardProps {
    title: string;
    value: ReactNode;
    subtitle?: ReactNode;
    trend?: {
        value: string;
        isPositive: boolean;
    };
    icon?: ReactNode;
    className?: string;
    valueClassName?: string;
}

export function KPICard({ title, value, subtitle, trend, icon, className = "", valueClassName = "" }: KPICardProps) {
    return (
        <Card className={`border-border/50 bg-card/50 backdrop-blur overflow-hidden group hover:border-primary/50 transition-colors relative ${className}`}>
            {/* Subtle top glow */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent group-hover:via-primary/50 transition-colors" />

            <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <p className="text-sm font-medium text-muted-foreground tracking-wide">{title}</p>
                    {icon && <div className="text-muted-foreground/50">{icon}</div>}
                </div>

                <div className="flex items-baseline gap-2 mb-2">
                    <h2 className={`text-4xl font-bold tracking-tight ${valueClassName}`}>{value}</h2>
                    {trend && (
                        <span className={`text-sm font-medium ${trend.isPositive ? "text-emerald-500" : "text-destructive"}`}>
                            {trend.value}
                        </span>
                    )}
                </div>

                {subtitle && (
                    <div className="text-sm text-muted-foreground/80 mt-auto">
                        {subtitle}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
