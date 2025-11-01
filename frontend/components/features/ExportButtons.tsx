"use client";

import { useState } from "react";
import { exportToPDF, exportToCSV, downloadFile } from "@/lib/api/export";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileDown, FileText, Table } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ExportButtonsProps {
  token: string | null;
}

export function ExportButtons({ token }: ExportButtonsProps) {
  const [exportingPDF, setExportingPDF] = useState(false);
  const [exportingCSV, setExportingCSV] = useState(false);

  const handleExportPDF = async () => {
    if (!token) {
      toast.error("Authentication required");
      return;
    }

    setExportingPDF(true);
    try {
      const blob = await exportToPDF(token);
      const filename = `savings-goals-${new Date().toISOString().split("T")[0]}.pdf`;
      downloadFile(blob, filename);
      toast.success("PDF exported successfully!", {
        description: `Downloaded as ${filename}`,
      });
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to export PDF";

      if (err.response?.status === 403) {
        toast.error("Export to PDF is a PRO feature", {
          description: "Please upgrade to export your data.",
        });
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setExportingPDF(false);
    }
  };

  const handleExportCSV = async (type: "goals" | "deposits") => {
    if (!token) {
      toast.error("Authentication required");
      return;
    }

    setExportingCSV(true);
    try {
      const blob = await exportToCSV(token, type);
      const filename = `${type}-${new Date().toISOString().split("T")[0]}.csv`;
      downloadFile(blob, filename);
      toast.success("CSV exported successfully!", {
        description: `Downloaded as ${filename}`,
      });
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Failed to export CSV";

      if (err.response?.status === 403) {
        toast.error("Export to CSV is a PRO feature", {
          description: "Please upgrade to export your data.",
        });
      } else {
        toast.error(errorMsg);
      }
    } finally {
      setExportingCSV(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileDown className="h-5 w-5" />
          Export Your Data
        </CardTitle>
        <CardDescription>
          Download your savings goals and deposits in various formats
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Export to PDF */}
          <Button
            onClick={handleExportPDF}
            disabled={exportingPDF || !token}
            className="w-full"
            variant="outline"
          >
            <FileText className="h-4 w-4 mr-2" />
            {exportingPDF ? "Exporting..." : "Export to PDF"}
          </Button>

          {/* Export to CSV (with dropdown) */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                disabled={exportingCSV || !token}
                className="w-full"
                variant="outline"
              >
                <Table className="h-4 w-4 mr-2" />
                {exportingCSV ? "Exporting..." : "Export to CSV"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleExportCSV("goals")}>
                Export Goals
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExportCSV("deposits")}>
                Export Deposits
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="text-xs text-muted-foreground space-y-1">
          <p>
            • <strong>PDF:</strong> Complete report with all goals and deposits
          </p>
          <p>
            • <strong>CSV (Goals):</strong> Spreadsheet with goal information
          </p>
          <p>
            • <strong>CSV (Deposits):</strong> Spreadsheet with all deposit
            records
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
