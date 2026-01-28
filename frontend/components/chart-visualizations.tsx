"use client";

import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Maximize2, AlertCircle } from "lucide-react";
import {
  BarChart3,
  PieChart as PieChartIcon,
  ScatterChart as ScatterChartIcon,
} from "lucide-react";

interface ChartConfig {
  chart_type: "BarChart" | "PieChart" | "ScatterChart" | "HeatMap";
  title: string;
  x_axis: string;
  y_axis: string;
  description: string;
  data: Record<string, any>[];
}

interface ChartVisualizationsProps {
  visualizations?: {
    charts: ChartConfig[];
  };
}

// Theme colors
const CHART_COLORS = [
  "#F97316", // Orange
  "#3B82F6", // Blue
  "#8B5CF6", // Purple
  "#EAB308", // Yellow
  "#F59E0B", // Amber
];

const CHART_COLORS_DARK = [
  "#8B5CF6", // Purple
  "#10B981", // Green
  "#F59E0B", // Amber
  "#A855F7", // Purple variant
  "#F97316", // Orange
];

const getChartColors = () => {
  if (typeof window !== "undefined") {
    const isDark = document.documentElement.classList.contains("dark");
    return isDark ? CHART_COLORS_DARK : CHART_COLORS;
  }
  return CHART_COLORS;
};

const getChartIcon = (type: string) => {
  switch (type) {
    case "BarChart":
      return <BarChart3 className="w-5 h-5" />;
    case "PieChart":
      return <PieChartIcon className="w-5 h-5" />;
    case "ScatterChart":
      return <ScatterChartIcon className="w-5 h-5" />;
    case "HeatMap":
      return <BarChart3 className="w-5 h-5" />;
    default:
      return <BarChart3 className="w-5 h-5" />;
  }
};

const PlotlyChart = ({
  config,
  index,
  isFullScreen = false,
}: {
  config: ChartConfig;
  index: number;
  isFullScreen?: boolean;
}) => {
  const plotRef = useRef<HTMLDivElement>(null);
  const [plotlyLib, setPlotlyLib] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const colors = getChartColors();
  const chartColor = colors[index % colors.length];

  // Dynamically load Plotly library
  useEffect(() => {
    if (typeof window === "undefined") return;

    import("plotly.js-dist-min")
      .then((lib) => {
        setPlotlyLib(lib.default || lib);
      })
      .catch((err) => {
        console.error("Failed to load Plotly:", err);
        setError("Failed to load chart library");
      });
  }, []);

  useEffect(() => {
    if (
      !plotRef.current ||
      !config.data ||
      config.data.length === 0 ||
      !plotlyLib
    ) {
      return;
    }

    try {
      const isDark =
        typeof window !== "undefined" &&
        document.documentElement.classList.contains("dark");

      const layout: Partial<Plotly.Layout> = {
        autosize: true,
        margin: { l: 60, r: 40, t: 40, b: 60 },
        paper_bgcolor: "rgba(0,0,0,0)",
        plot_bgcolor: "rgba(0,0,0,0)",
        font: {
          color: isDark ? "#a1a1aa" : "#71717a",
          size: 12,
        },
        xaxis: {
          title: { text: config.x_axis },
          gridcolor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
          linecolor: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)",
        },
        yaxis: {
          title: { text: config.y_axis },
          gridcolor: isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)",
          linecolor: isDark ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.2)",
        },
        showlegend: config.chart_type === "PieChart",
        legend: {
          bgcolor: "rgba(0,0,0,0)",
          font: { color: isDark ? "#a1a1aa" : "#71717a" },
        },
      };

      const plotConfig: Partial<Plotly.Config> = {
        responsive: true,
        displayModeBar: isFullScreen,
        displaylogo: false,
      };

      let plotData: Plotly.Data[] = [];
      const dataKeys = Object.keys(config.data[0] || {});

      switch (config.chart_type) {
        case "BarChart": {
          const xKey = dataKeys[0];
          const yKey = dataKeys[1];
          if (!xKey || !yKey) break;

          plotData = [
            {
              type: "bar",
              x: config.data.map((d) => d[xKey]),
              y: config.data.map((d) => d[yKey]),
              marker: { color: chartColor },
            } as Plotly.Data,
          ];
          break;
        }

        case "PieChart": {
          const labelKey = dataKeys[0];
          const valueKey = dataKeys[1];
          if (!labelKey || !valueKey) break;

          plotData = [
            {
              type: "pie",
              labels: config.data.map((d) => d[labelKey]),
              values: config.data.map((d) => d[valueKey]),
              marker: {
                colors: config.data.map(
                  (_, idx) => colors[idx % colors.length]
                ),
              },
            } as Plotly.Data,
          ];
          break;
        }

        case "ScatterChart": {
          const xKey = dataKeys[0];
          const yKey = dataKeys[1];
          if (!xKey || !yKey) break;

          plotData = [
            {
              type: "scatter",
              mode: "markers",
              x: config.data.map((d) => d[xKey]),
              y: config.data.map((d) => d[yKey]),
              marker: { color: chartColor, size: 10 },
            } as Plotly.Data,
          ];
          break;
        }

        case "HeatMap": {
          // HeatMap expects data with x, y, and value fields
          const xValues = [...new Set(config.data.map((d) => d.x))];
          const yValues = [...new Set(config.data.map((d) => d.y))];

          // Create z matrix for heatmap
          const zMatrix: number[][] = [];

          yValues.forEach((yVal) => {
            const row: number[] = [];
            xValues.forEach((xVal) => {
              const dataPoint = config.data.find(
                (d) => d.x === xVal && d.y === yVal
              );
              row.push(dataPoint ? dataPoint.value : 0);
            });
            zMatrix.push(row);
          });

          plotData = [
            {
              type: "heatmap",
              x: xValues,
              y: yValues,
              z: zMatrix,
              colorscale: "Viridis",
              showscale: true,
            } as Plotly.Data,
          ];
          break;
        }
      }

      if (plotData.length > 0) {
        plotlyLib.newPlot(plotRef.current, plotData, layout, plotConfig);
      }

      return () => {
        if (plotRef.current) {
          plotlyLib.purge(plotRef.current);
        }
      };
    } catch (err) {
      console.error("Error rendering chart:", err);
      setError("Failed to render chart");
    }
  }, [config, index, isFullScreen, plotlyLib, chartColor, colors]);

  if (error) {
    return (
      <div className="w-full h-[300px] flex items-center justify-center text-destructive">
        <div className="flex flex-col items-center gap-2">
          <AlertCircle className="w-8 h-8" />
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  if (!plotlyLib) {
    return (
      <div className="w-full h-[300px] animate-pulse bg-muted rounded-md" />
    );
  }

  return (
    <div
      ref={plotRef}
      style={{ width: "100%", height: isFullScreen ? "100%" : "300px" }}
    />
  );
};

export function ChartVisualizations({
  visualizations,
}: ChartVisualizationsProps) {
  const charts = visualizations?.charts || [];
  const [selectedChart, setSelectedChart] = useState<ChartConfig | null>(null);
  const [selectedChartIndex, setSelectedChartIndex] = useState<number>(0);

  const openFullScreen = (chart: ChartConfig, index: number) => {
    setSelectedChart(chart);
    setSelectedChartIndex(index);
  };

  const closeFullScreen = () => {
    setSelectedChart(null);
  };

  if (charts.length === 0) {
    return (
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-chart-4/10">
            <BarChart3 className="w-5 h-5 text-chart-4" />
          </div>
          <h3 className="text-lg font-semibold text-card-foreground">
            Data Visualizations
          </h3>
        </div>
        <div className="text-center py-12 text-muted-foreground">
          <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No visualizations available for this dataset</p>
          <p className="text-sm mt-2">
            The data structure may not be suitable for meaningful charts
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-chart-4/10">
          <BarChart3 className="w-5 h-5 text-chart-4" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">
          Data Visualizations
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {charts.map((chart, index) => (
          <Card
            key={index}
            className={`p-6 group relative cursor-pointer hover:shadow-lg transition-all ${
              charts.length === 1
                ? "lg:col-span-2"
                : index === charts.length - 1 && charts.length % 2 !== 0
                ? "lg:col-span-2"
                : ""
            }`}
            onClick={() => openFullScreen(chart, index)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="text-chart-4">
                  {getChartIcon(chart.chart_type)}
                </div>
                <h4 className="text-sm font-semibold text-card-foreground">
                  {chart.title}
                </h4>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  openFullScreen(chart, index);
                }}
              >
                <Maximize2 className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              {chart.description}
            </p>
            <PlotlyChart config={chart} index={index} />
          </Card>
        ))}
      </div>

      {/* Full-Screen Modal */}
      <Dialog open={!!selectedChart} onOpenChange={closeFullScreen}>
        <DialogContent className="max-w-[90vw] w-[90vw] h-[80vh] p-6">
          <DialogTitle className="sr-only">
            {selectedChart?.title || "Chart Visualization"}
          </DialogTitle>
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="text-chart-4">
                  {selectedChart && getChartIcon(selectedChart.chart_type)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-card-foreground">
                    {selectedChart?.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedChart?.description}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              {selectedChart && (
                <PlotlyChart
                  config={selectedChart}
                  index={selectedChartIndex}
                  isFullScreen={true}
                />
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
