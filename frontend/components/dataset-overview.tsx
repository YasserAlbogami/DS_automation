"use client";

import { Card } from "@/components/ui/card";
import { Database, Table, AlertTriangle, Columns } from "lucide-react";

interface DatasetOverviewProps {
  analysisData: any; // Backend response data
}

export function DatasetOverview({ analysisData }: DatasetOverviewProps) {
  // Extract metrics from backend response
  const metrics = analysisData?.metrics || {};
  const totalRows = metrics.total_rows || 0;
  const totalColumns = metrics.total_columns || 0;
  const totalMissing = metrics.total_missing || 0;
  const numericColumns = metrics.numeric_columns?.length || 0;
  const categoricalColumns = metrics.categorical_columns?.length || 0;

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-6 text-card-foreground">
        Dataset Overview
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-chart-1/10 border border-chart-1/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded bg-chart-1/20 flex items-center justify-center">
              <Table className="w-4 h-4 text-chart-1" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              Total Rows
            </span>
          </div>
          <p className="text-2xl font-bold text-chart-1">
            {totalRows.toLocaleString()}
          </p>
        </div>

        <div className="p-4 rounded-lg bg-chart-2/10 border border-chart-2/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded bg-chart-2/20 flex items-center justify-center">
              <Columns className="w-4 h-4 text-chart-2" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              Total Columns
            </span>
          </div>
          <p className="text-2xl font-bold text-chart-2">{totalColumns}</p>
        </div>

        <div className="p-4 rounded-lg bg-chart-3/10 border border-chart-3/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded bg-chart-3/20 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4 text-chart-3" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              Missing Values
            </span>
          </div>
          <p className="text-2xl font-bold text-chart-3">{totalMissing}</p>
        </div>

        <div className="p-4 rounded-lg bg-chart-4/10 border border-chart-4/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded bg-chart-4/20 flex items-center justify-center">
              <Database className="w-4 h-4 text-chart-4" />
            </div>
            <span className="text-sm font-medium text-muted-foreground">
              Data Types
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-chart-4 font-semibold">{numericColumns}</span>
            <span className="text-muted-foreground">num,</span>
            <span className="text-chart-4 font-semibold">
              {categoricalColumns}
            </span>
            <span className="text-muted-foreground">cat</span>
          </div>
        </div>
      </div>
    </Card>
  );
}
