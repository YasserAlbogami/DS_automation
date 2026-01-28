"use client";

import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3 } from "lucide-react";

interface NumericStat {
  column: string;
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
}

interface CategoricalStat {
  column: string;
  unique_values: number;
  most_common: string;
  frequency: number;
}

interface Correlation {
  var1: string;
  var2: string;
  correlation: number;
}

interface EDAData {
  numeric_stats?: NumericStat[];
  categorical_stats?: CategoricalStat[];
  correlations?: Correlation[];
}

interface EDAResultsProps {
  edaData?: EDAData;
}

export function EDAResults({ edaData }: EDAResultsProps) {
  // Use real data or show empty state
  const hasNumericStats =
    edaData?.numeric_stats && edaData.numeric_stats.length > 0;
  const hasCategoricalStats =
    edaData?.categorical_stats && edaData.categorical_stats.length > 0;
  const hasCorrelations =
    edaData?.correlations && edaData.correlations.length > 0;

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-chart-1/10">
          <BarChart3 className="w-5 h-5 text-chart-1" />
        </div>
        <h3 className="text-lg font-semibold text-card-foreground">
          Exploratory Data Analysis
        </h3>
      </div>

      <Tabs defaultValue="stats" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="categorical">Categories</TabsTrigger>
          <TabsTrigger value="correlation">Correlations</TabsTrigger>
        </TabsList>

        <TabsContent value="stats" className="mt-6">
          {hasNumericStats ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-semibold text-card-foreground">
                      Column
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-card-foreground">
                      Mean
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-card-foreground">
                      Median
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-card-foreground">
                      Std Dev
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-card-foreground">
                      Min
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-semibold text-card-foreground">
                      Max
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {edaData.numeric_stats!.map((stat, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-border/50 hover:bg-accent/5"
                    >
                      <td className="py-3 px-4 font-mono text-sm text-chart-1 font-semibold">
                        {stat.column}
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-muted-foreground">
                        {stat.mean.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-muted-foreground">
                        {stat.median.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-muted-foreground">
                        {stat.std.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-muted-foreground">
                        {stat.min.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-sm text-right text-muted-foreground">
                        {stat.max.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No numeric statistics available</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="categorical" className="mt-6">
          {hasCategoricalStats ? (
            <div className="space-y-4">
              {edaData.categorical_stats!.map((cat, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-lg bg-accent/5 border border-border"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm text-chart-2 font-semibold">
                      {cat.column}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {cat.unique_values} unique values
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm text-muted-foreground">
                      Most common:
                    </span>
                    <span className="font-semibold text-card-foreground">
                      {cat.most_common}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({cat.frequency} occurrences)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No categorical features in this dataset</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="correlation" className="mt-6">
          {hasCorrelations ? (
            <div className="space-y-3">
              {edaData.correlations!.map((corr, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-4 p-4 rounded-lg bg-accent/5 border border-border"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-mono text-chart-1 font-semibold">
                        {corr.var1}
                      </span>
                      <span className="text-muted-foreground">↔</span>
                      <span className="font-mono text-chart-2 font-semibold">
                        {corr.var2}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-24 h-2 bg-accent rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          corr.correlation > 0
                            ? "bg-gradient-to-r from-chart-1 to-chart-2"
                            : "bg-gradient-to-r from-destructive to-orange-500"
                        }`}
                        style={{
                          width: `${Math.abs(corr.correlation) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="font-semibold text-card-foreground w-12 text-right">
                      {corr.correlation}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>No meaningful correlations found (threshold: |r| &gt; 0.3)</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Card>
  );
}
