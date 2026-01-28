"use client";

import { Card } from "@/components/ui/card";
import { FileText, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface ColumnInfo {
  name: string;
  description?: string;
  dataType: string;
  missingValues: number;
}

interface ColumnInformationProps {
  columns?: ColumnInfo[];
}

export function ColumnInformation({ columns = [] }: ColumnInformationProps) {
  // If no columns provided, show empty state
  if (!columns || columns.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-chart-3/10">
            <FileText className="w-5 h-5 text-chart-3" />
          </div>
          <h3 className="text-lg font-semibold text-card-foreground">
            Column Information
          </h3>
        </div>
        <div className="text-center py-8 text-muted-foreground">
          <p>No column information available</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-chart-3/10">
          <FileText className="w-5 h-5 text-chart-3" />
        </div>
        <h3 className="text-lg font-semibold text-card-foreground">
          Column Information
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 text-sm font-semibold text-card-foreground">
                Column Name
              </th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-card-foreground">
                Description
              </th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-card-foreground">
                Data Type
              </th>
              <th className="text-right py-3 px-4 text-sm font-semibold text-card-foreground">
                Missing Values
              </th>
            </tr>
          </thead>
          <tbody>
            {columns.map((column, idx) => (
              <tr
                key={idx}
                className="border-b border-border/50 hover:bg-accent/5 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-chart-3" />
                    <span className="font-mono text-sm text-card-foreground font-medium">
                      {column.name}
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-sm text-muted-foreground">
                    {column.description || "No description available"}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <Badge
                    variant="secondary"
                    className="bg-chart-3/10 text-chart-3 hover:bg-chart-3/20"
                  >
                    {column.dataType}
                  </Badge>
                </td>
                <td className="py-3 px-4 text-right">
                  {column.missingValues > 0 ? (
                    <div className="flex items-center justify-end gap-2">
                      <AlertCircle className="w-4 h-4 text-destructive" />
                      <Badge variant="destructive" className="font-mono">
                        {column.missingValues.toLocaleString()}
                      </Badge>
                    </div>
                  ) : (
                    <Badge
                      variant="secondary"
                      className="bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20 font-mono"
                    >
                      0
                    </Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
