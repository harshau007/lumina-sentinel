"use client";

import { useSentinelStore } from "@/store/useSentinelStore";
import { columns } from "@/components/credentials/columns";
import { DataTable } from "@/components/credentials/data-table";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw, FileJson, FileText, File } from "lucide-react";
import { toast } from "sonner";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function CredentialsPage() {
    const { leakedCredentials, initializeData } = useSentinelStore();

    const handleRefresh = async () => {
        toast.promise(
            // Simulate network delay for the crawl
            new Promise(resolve => setTimeout(resolve, 1500)).then(() => initializeData()),
            {
                loading: "Scanning dark web marketplaces...",
                success: "Scan complete. Data synchronized.",
                error: "Failed to synchronize credentials intelligence",
            }
        );
    };

    const handleExportCSV = () => {
        if (!leakedCredentials || leakedCredentials.length === 0) {
            toast.error("No data to export");
            return;
        }

        const headers = ["ID", "Email", "Source", "Date Leaked", "Password Pwned", "Domain"];
        const csvContent = [
            headers.join(","),
            ...leakedCredentials.map(cred =>
                [cred.id, cred.email, `"${cred.source}"`, cred.dateLeaked, cred.passwordPwned, cred.domain].join(",")
            )
        ].join("\n");

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `credentials_export_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Exported as CSV");
    };

    const handleExportJSON = () => {
        if (!leakedCredentials || leakedCredentials.length === 0) {
            toast.error("No data to export");
            return;
        }

        const jsonString = JSON.stringify(leakedCredentials, null, 2);
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `credentials_export_${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        toast.success("Exported as JSON");
    };

    const handleExportPDF = () => {
        if (!leakedCredentials || leakedCredentials.length === 0) {
            toast.error("No data to export");
            return;
        }

        const doc = new jsPDF();

        doc.setFontSize(16);
        doc.text("Credential Leaks Report", 14, 22);
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

        const tableColumn = ["Email", "Source", "Date Leaked", "Password Pwned", "Domain"];
        const tableRows = leakedCredentials.map(cred => [
            cred.email,
            cred.source,
            new Date(cred.dateLeaked).toLocaleDateString(),
            cred.passwordPwned ? "Yes" : "No",
            cred.domain
        ]);

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 36,
            theme: 'grid',
            styles: { fontSize: 8, cellPadding: 3 },
            headStyles: { fillColor: [41, 128, 185], textColor: 255 }
        });

        doc.save(`credentials_export_${new Date().toISOString().split('T')[0]}.pdf`);
        toast.success("Exported as PDF");
    };

    return (
        <div className="flex flex-col gap-6 w-full max-w-[1600px] mx-auto animate-in fade-in duration-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Credential Leaks Monitor</h1>
                    <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
                        Real-time monitoring of compromised credentials detected across dark web marketplaces, paste sites, and botnet logs.
                    </p>
                </div>
                <div className="flex gap-3">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="border-border/50 bg-background/50 hover:bg-muted/20 gap-2">
                                <Download className="w-4 h-4" />
                                Export Report
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={handleExportCSV} className="cursor-pointer gap-2">
                                <FileText className="w-4 h-4" />
                                Export as CSV
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={handleExportJSON} className="cursor-pointer gap-2">
                                <FileJson className="w-4 h-4" />
                                Export as JSON
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={handleExportPDF} className="cursor-pointer gap-2">
                                <File className="w-4 h-4" />
                                Export as PDF
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Button onClick={handleRefresh} className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 font-semibold">
                        <RefreshCw className="w-4 h-4" />
                        Refresh Data
                    </Button>
                </div>
            </div>

            <DataTable columns={columns} data={leakedCredentials} />
        </div>
    );
}
